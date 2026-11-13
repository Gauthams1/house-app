import { createServer, request as httpRequest } from 'node:http';
import type {
  ClientRequest,
  IncomingHttpHeaders,
  IncomingMessage,
  Server,
} from 'node:http';
import type { ProjectFile } from '@house/project-model';
import { handleMcp } from './mcp-http';
export const fixtureToken = 'fixture-token-0123456789abcdef';
export const pingBody = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });
export interface Probe {
  method?: string;
  path?: string;
  headers?: Record<string, string | undefined>;
  body?: string | string[];
}
export interface Reply {
  status: number;
  headers: IncomingHttpHeaders;
  text: string;
}
export interface Fixture {
  server: Server;
  port: number;
}
export async function listenFixture(file?: ProjectFile): Promise<Fixture> {
  const server = createServer((request, response): void => {
    void handleMcp(request, response, fixtureToken, file);
  });
  await new Promise<void>((resolve, reject): void => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing fixture server');
  return { server, port: address.port };
}
export async function closeFixture(fixture: Fixture): Promise<void> {
  fixture.server.closeAllConnections();
  await new Promise<void>((resolve): void => {
    fixture.server.close((): void => {
      resolve();
    });
  });
}
function requestHeaders(
  overrides: Record<string, string | undefined> = {},
): Record<string, string> {
  const merged: Record<string, string | undefined> = {
    Authorization: `Bearer ${fixtureToken}`,
    Accept: 'application/json, text/event-stream',
    'Content-Type': 'application/json',
    ...overrides,
  };
  return Object.fromEntries(
    Object.entries(merged).filter((entry): entry is [string, string] => !!entry[1]),
  );
}
async function collect(response: IncomingMessage): Promise<Reply> {
  let text = '';
  response.setEncoding('utf8');
  for await (const chunk of response) text += String(chunk);
  return { status: response.statusCode ?? 0, headers: response.headers, text };
}
function writeBody(request: ClientRequest, body: string | string[]): void {
  if (typeof body === 'string') {
    request.end(body);
    return;
  }
  for (const part of body.slice(0, -1)) request.write(part);
  request.end(body.at(-1));
}
export function probe(port: number, spec: Probe = {}): Promise<Reply> {
  const method = spec.method ?? 'POST';
  return new Promise((resolve, reject): void => {
    const request = httpRequest(
      {
        host: '127.0.0.1',
        port,
        method,
        path: spec.path ?? '/mcp',
        headers: requestHeaders(spec.headers),
      },
      (response): void => {
        void collect(response).then(resolve, reject);
      },
    );
    request.on('error', reject);
    writeBody(request, spec.body ?? (method === 'POST' ? pingBody : ''));
  });
}
export interface ProblemBody {
  code: number;
  message: string;
  data: { status: number; reason: string };
}
export function errorOf(reply: Reply): ProblemBody {
  return (JSON.parse(reply.text) as { error: ProblemBody }).error;
}
