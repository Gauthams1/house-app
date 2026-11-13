import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { expect, it } from 'vitest';
import { handleMcp } from './mcp-http';
async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve, reject): void => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing fixture server');
  return `http://127.0.0.1:${String(address.port)}/mcp`;
}
async function close(server: Server): Promise<void> {
  server.closeAllConnections();
  await new Promise<void>((resolve): void => {
    server.close((): void => {
      resolve();
    });
  });
}
it('serves authenticated MCP requests over HTTP and rejects hostile origins', async (): Promise<void> => {
  const file = { version: 1 as const, name: 'Public test fixture', elements: [] };
  const server = createServer((request, response): void => {
    void handleMcp(request, response, 'fixture-token', file);
  });
  const url = await listen(server);
  try {
    const init = await post(url, 'initialize');
    expect(init.status).toBe(200);
    expect(await init.json()).toHaveProperty('result.serverInfo.name', 'Home');
    const denied = await post(url, 'tools/list', 'https://hostile.example');
    expect(denied.status).toBe(403);
  } finally {
    await close(server);
  }
});
async function post(url: string, method: string, origin?: string): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer fixture-token',
      ...(origin ? { Origin: origin } : {}),
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method }),
  });
}
