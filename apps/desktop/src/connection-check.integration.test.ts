import { defaultMcpPolicy, deniedMcpPolicy, mcpToolCatalog } from '@house/desktop-bridge';
import { installMcpPolicy } from './mcp-policy-state';
import { createServer } from 'node:http';
import { afterEach, expect, it } from 'vitest';
import { startConnection, stopConnection, connectionStatus } from './connections';
import { checkConnection } from './connection-check';
afterEach(async () => {
  await stopConnection();
  installMcpPolicy(defaultMcpPolicy());
});
async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Port unavailable');
  await new Promise<void>((resolve) => {
    server.close(() => {
      resolve();
    });
  });
  return address.port;
}
async function initialize(endpoint: string, token: string): Promise<Response> {
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-03-26',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        clientInfo: { name: 'integration-client', version: '1' },
      },
    }),
  });
}
it('checks the real listener and tools without fabricating an external client', async () => {
  const status = await startConnection(await freePort());
  const check = await checkConnection();
  expect(check.tools.map((t) => t.name)).toContain('house_get_relationships');
  expect(check.tools.map((t) => t.name)).toContain('house_apply_changes');
  expect(connectionStatus().clients).toEqual([]);
  const response = await initialize(status.endpoint, status.token);
  expect(await response.json()).toHaveProperty('result.protocolVersion', '2025-03-26');
  expect(connectionStatus().clients?.[0]?.name).toBe('integration-client');
});
it('revokes old credentials, diagnostics and client observations on stop/restart', async () => {
  const before = await startConnection(await freePort());
  await initialize(before.endpoint, before.token);
  await stopConnection();
  await expect(checkConnection()).rejects.toThrow('Enable local MCP');
  const after = await startConnection(Number(new URL(before.endpoint).port));
  expect(connectionStatus().clients).toEqual([]);
  expect((await initialize(after.endpoint, before.token)).status).toBe(401);
  expect((await initialize(after.endpoint, after.token)).status).toBe(200);
});

it('reports an intentional zero-tool policy as a successful listener check', async () => {
  const policy = deniedMcpPolicy();
  policy.disabledTools = mcpToolCatalog.map((t) => t.name);
  installMcpPolicy(policy);
  await startConnection(await freePort());
  expect((await checkConnection()).tools).toHaveLength(0);
});
