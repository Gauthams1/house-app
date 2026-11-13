import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { createServer } from 'node:http';
import { commandDeliverySchema } from '@house/project-model';
import {
  acknowledgeCommand,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { startConnection, stopConnection } from './connections';
import { resetAuthThrottle } from './mcp-auth';
import { closeFixture, listenFixture, probe } from './mcp-http-client.test-support';
import type { Fixture } from './mcp-http-client.test-support';
let fixture: Fixture;
const deliveries: string[] = [];
const file = { version: 1 as const, name: 'Concurrency fixture', elements: [] };
beforeAll(async (): Promise<void> => {
  fixture = await listenFixture(file);
});
afterAll(async (): Promise<void> => {
  await closeFixture(fixture);
});
beforeEach((): void => {
  resetAuthThrottle();
  deliveries.length = 0;
  syncWorkspace(
    JSON.stringify({ file, projectId: 'concurrency', revision: 4, readOnly: false }),
    (text): void => {
      deliveries.push(commandDeliverySchema.parse(JSON.parse(text)).id);
    },
  );
  setCommandAccess(true);
});
afterEach(async (): Promise<void> => {
  setCommandAccess(false);
  await stopConnection();
});
function writeBody(id: number, upper: number): string {
  return JSON.stringify({
    jsonrpc: '2.0',
    id,
    method: 'tools/call',
    params: {
      name: 'house_command',
      arguments: { revision: 4, command: { type: 'new', upper, basements: 0 } },
    },
  });
}
interface ToolReply {
  result: { isError: boolean; content: { text: string }[] };
}
async function call(port: number, id: number, upper: number): Promise<ToolReply> {
  const reply = await probe(port, { body: writeBody(id, upper) });
  expect(reply.status).toBe(200);
  return JSON.parse(reply.text) as ToolReply;
}
it('rejects a second write over HTTP while the first is awaiting acknowledgement', async (): Promise<void> => {
  const first = call(fixture.port, 1, 1);
  await expect.poll(() => deliveries.length).toBe(1);
  const second = await call(fixture.port, 2, 2);
  expect(second.result.isError).toBe(true);
  expect(second.result.content[0]?.text).toContain('pending or unknown');
  expect(deliveries).toHaveLength(1);
  acknowledgeCommand(JSON.stringify({ id: deliveries[0], revision: 5, error: '' }));
  expect((await first).result.isError).toBe(false);
});
it('delivers exactly one of three simultaneous writes and rejects the others', async (): Promise<void> => {
  const calls = [1, 2, 3].map((id) => call(fixture.port, id, id));
  const settled: ToolReply[] = [];
  for (const pending of calls) void pending.then((reply) => settled.push(reply));
  await expect.poll(() => settled.length).toBe(2);
  expect(deliveries).toHaveLength(1);
  acknowledgeCommand(JSON.stringify({ id: deliveries[0], revision: 5, error: '' }));
  const replies = await Promise.all(calls);
  expect(replies.filter((reply) => reply.result.isError)).toHaveLength(2);
});
async function freePort(): Promise<number> {
  const probeServer = createServer();
  await new Promise<void>((resolve): void => {
    probeServer.listen(0, '127.0.0.1', resolve);
  });
  const address = probeServer.address();
  if (!address || typeof address === 'string') throw new Error('Port unavailable');
  await new Promise<void>((resolve): void => {
    probeServer.close((): void => {
      resolve();
    });
  });
  return address.port;
}
const bearer = (token: string): { headers: Record<string, string> } => ({
  headers: { Authorization: `Bearer ${token}` },
});
it('refuses connections once the listener stops', async (): Promise<void> => {
  const port = await freePort();
  const first = await startConnection(port);
  expect((await probe(port, bearer(first.token))).status).toBe(200);
  await stopConnection();
  await expect(probe(port, bearer(first.token))).rejects.toThrow();
});
it('rotates the token on restart so the old one is revoked on the same port', async (): Promise<void> => {
  const port = await freePort();
  const first = await startConnection(port);
  await stopConnection();
  const second = await startConnection(port);
  expect(second.token).toMatch(/^[0-9a-f]{64}$/);
  expect(second.token).not.toBe(first.token);
  expect((await probe(port, bearer(first.token))).status).toBe(401);
  expect((await probe(port, bearer(second.token))).status).toBe(200);
});
