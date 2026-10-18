import { supportedMcpVersion } from './mcp-versions';
import { mcpCommandReply } from './mcp-command-reply';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { mcpReply } from './mcp-protocol';
import type { ProjectFile } from '@house/project-model';
export function authenticated(request: IncomingMessage, token: string): boolean {
  const origin = request.headers.origin;
  return (
    request.headers.authorization === `Bearer ${token}` &&
    (!origin || /^http:\/\/(127\.0\.0\.1|localhost)(:[0-9]+)?$/.test(origin))
  );
}
async function readBody(request: IncomingMessage): Promise<unknown> {
  request.setEncoding('utf8');
  let text = '';
  for await (const chunk of request) {
    text += String(chunk);
    if (text.length > 1_000_000) throw new Error('Request too large');
  }
  return JSON.parse(text) as unknown;
}
export async function handleMcp(
  request: IncomingMessage,
  response: ServerResponse,
  token: string,
  file: ProjectFile | undefined,
): Promise<void> {
  const code = httpStatus(request, token);
  if (code !== 200) {
    response.writeHead(code, { Allow: 'POST' }).end();
    return;
  }
  await replyRpc(request, response, file);
}

export function httpStatus(request: IncomingMessage, token: string): number {
  if (!authenticated(request, token)) return 403;
  if (request.url !== '/mcp') return 404;
  if (request.method !== 'POST') return 405;
  const version = request.headers['mcp-protocol-version'];
  if (version && !supportedMcpVersion(version)) return 400;
  return contentStatus(request);
}
function contentStatus(request: IncomingMessage): number {
  if (
    !request.headers.accept?.includes('application/json') ||
    !request.headers.accept.includes('text/event-stream')
  )
    return 406;
  if (!request.headers['content-type']?.includes('application/json')) return 415;
  return 200;
}

async function replyRpc(
  request: IncomingMessage,
  response: ServerResponse,
  file: ProjectFile | undefined,
): Promise<void> {
  try {
    const body = await readBody(request);
    const result = (await mcpCommandReply(body)) ?? mcpReply(body, file);
    if (!result) {
      response.writeHead(202).end();
      return;
    }
    response
      .writeHead(200, { 'Content-Type': 'application/json' })
      .end(JSON.stringify(result));
  } catch {
    response.writeHead(400).end();
  }
}
