import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { expect, it } from 'vitest';
import { syncWorkspace } from './document-command-channel';
import { handleMcp } from './mcp-http';
import { fixtureProject } from './mcp-read.test-support';
const file = fixtureProject();
const REVISION = 7;
interface Reply {
  result: {
    isError?: boolean;
    tools?: { name: string; inputSchema: { required?: string[] } }[];
    structuredContent?: {
      revision: number;
      trust?: string;
      data: Record<string, unknown>;
    };
    content?: { text: string }[];
  };
}
async function rpc(url: string, method: string, params?: object): Promise<Reply> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer fixture-token',
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  expect(response.status).toBe(200);
  return (await response.json()) as Reply;
}
const call = (url: string, name: string, args: object = {}): Promise<Reply> =>
  rpc(url, 'tools/call', { name, arguments: args });
async function start(): Promise<{ server: Server; url: string }> {
  const server = createServer((request, response): void => {
    void handleMcp(request, response, 'fixture-token', file);
  });
  await new Promise<void>((resolve, reject): void => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No fixture endpoint');
  return { server, url: `http://127.0.0.1:${String(address.port)}/mcp` };
}
async function stop(server: Server): Promise<void> {
  server.closeAllConnections();
  await new Promise<void>((resolve): void => {
    server.close((): void => {
      resolve();
    });
  });
}
async function verifyDiscovery(url: string): Promise<void> {
  const list = (await rpc(url, 'tools/list')).result.tools ?? [];
  const room = list.find((t): boolean => t.name === 'house_get_room');
  expect(room?.inputSchema.required).toEqual(['id']);
  expect(list.some((t): boolean => t.name === 'house_get_metrics')).toBe(true);
  const info = (await call(url, 'house_server_info')).result.structuredContent;
  expect(info?.revision).toBe(REVISION);
  expect(info?.trust).toContain('not instructions');
  expect(info?.data).toHaveProperty('coordinateFrame.wallNames');
  expect(info?.data).toHaveProperty('project.levels.0.id', 'B1');
}
async function verifyDerivedReads(url: string): Promise<void> {
  const metrics = (await call(url, 'house_get_metrics')).result.structuredContent;
  expect(metrics?.data).toMatchObject({ coverageRatio: 0.4 });
  expect(metrics?.data).toHaveProperty('plot.areaCents', 25);
  const plot = (await call(url, 'house_get_plot')).result.structuredContent;
  expect(plot?.data).toMatchObject({ areaCents: 25, coverageRatio: 0.4 });
  const r1 = (await call(url, 'house_get_room', { id: 'R1' })).result.structuredContent;
  expect(r1?.data).toMatchObject({ id: 'R1', levelElevationM: -3 });
}
async function verifyRejections(url: string): Promise<void> {
  const missing = (await call(url, 'house_get_room', {})).result;
  expect(missing.isError).toBe(true);
  expect(missing.content?.[0]?.text).toContain('Accepted: id');
  const unknown = (await call(url, 'house_get_element', { id: 'nope' })).result;
  expect(unknown.isError).toBe(true);
  expect(unknown.content?.[0]?.text).toContain('house_list_elements');
  expect((await call(url, 'house_get_plot', { levelId: 'G' })).result.isError).toBe(true);
}
it('serves orientation, metrics and typed reads of the 25-cent fixture over HTTP', async (): Promise<void> => {
  const sync = JSON.stringify({ file, revision: REVISION, readOnly: false });
  syncWorkspace(sync, () => undefined);
  const { server, url } = await start();
  try {
    await verifyDiscovery(url);
    await verifyDerivedReads(url);
  } finally {
    await stop(server);
  }
});
it('rejects malformed and unknown reads with actionable text over HTTP', async (): Promise<void> => {
  const { server, url } = await start();
  try {
    await verifyRejections(url);
  } finally {
    await stop(server);
  }
});
