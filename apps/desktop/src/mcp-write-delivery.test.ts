import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { commandDeliverySchema, defaultBuilding } from '@house/project-model';
import { defaultMcpPolicy } from '@house/desktop-bridge';
import { mcpCommandReply } from './mcp-command-reply';
import { installMcpPolicy } from './mcp-policy-state';
import {
  acknowledgeCommand,
  commandPending,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
interface Reply {
  isError: boolean;
  structuredContent: Record<string, unknown>;
  content: { text: string }[];
}
// 'ok' acknowledges cleanly, 'never' leaves the delivery pending, other text is a renderer error.
type Ack = string;
let deliveries: string[] = [];
function sync(ack: Ack = 'ok', readOnly = false): void {
  deliveries = [];
  const file = { version: 1, name: 'Fixture', building: defaultBuilding(), elements: [] };
  syncWorkspace(
    JSON.stringify({ file, projectId: 'p1', revision: 4, readOnly }),
    (text) => {
      const id = commandDeliverySchema.parse(JSON.parse(text)).id;
      deliveries.push(id);
      if (ack === 'never') return;
      acknowledgeCommand(
        JSON.stringify({ id, revision: 5, error: ack === 'ok' ? '' : ack }),
      );
    },
  );
}
async function call(name: string, args: unknown): Promise<Reply> {
  const reply = (await mcpCommandReply({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args },
  })) as { result: Reply };
  return reply.result;
}
const text = (reply: Reply): string => reply.content[0]?.text ?? '';
beforeEach(() => {
  installMcpPolicy(defaultMcpPolicy());
});
afterEach(() => {
  setCommandAccess(false);
  vi.useRealTimers();
});
const addLevel = { revision: 4, kind: 'upper' };
it('rejects writes while disabled or read-only with a non-retry hint', async () => {
  sync();
  const off = await call('house_add_level', { revision: 4, kind: 'upper' });
  expect(off.structuredContent).toMatchObject({ errorCode: 'WRITE_DISABLED' });
  expect(text(off)).toContain('Model writes are disabled');
  sync('ok', true);
  setCommandAccess(true);
  const readOnly = await call('house_add_level', { revision: 4, kind: 'upper' });
  expect(readOnly.structuredContent).toMatchObject({ errorCode: 'WRITE_DISABLED' });
  expect(text(readOnly)).toContain('read-only');
});
it('reports WRITE_BUSY while an earlier command is unacknowledged', async () => {
  sync('never');
  setCommandAccess(true);
  const first = call('house_add_level', { revision: 4, kind: 'upper' });
  await vi.waitFor(() => {
    expect(deliveries).toHaveLength(1);
  });
  const second = await call('house_add_level', { revision: 4, kind: 'basement' });
  expect(second.structuredContent).toMatchObject({ errorCode: 'WRITE_BUSY' });
  acknowledgeCommand(JSON.stringify({ id: deliveries[0], revision: 5, error: '' }));
  expect((await first).isError).toBe(false);
  expect(commandPending()).toBe(false);
});
it('marks a renderer rejection with its own code and message', async () => {
  sync('Level is locked.');
  setCommandAccess(true);
  const rejected = await call('house_add_level', addLevel);
  expect(rejected.isError).toBe(true);
  expect(rejected.structuredContent).toMatchObject({ errorCode: 'COMMAND_REJECTED' });
  expect(text(rejected)).toContain('Level is locked.');
});
it('marks an unacknowledged delivery as unconfirmed', async () => {
  vi.useFakeTimers();
  sync('never');
  setCommandAccess(true);
  const pending = call('house_add_level', addLevel);
  await vi.advanceTimersByTimeAsync(5001);
  const unknown = await pending;
  expect(unknown.structuredContent).toMatchObject({ errorCode: 'DELIVERY_UNCONFIRMED' });
  expect(text(unknown)).toContain('did not acknowledge');
  expect(unknown.structuredContent['data']).toHaveProperty('deliveryId', deliveries[0]);
  acknowledgeCommand(JSON.stringify({ id: deliveries[0], revision: 5, error: '' }));
});
it('leaves successful receipts free of error fields', async () => {
  sync();
  setCommandAccess(true);
  const reply = await call('house_add_level', { revision: 4, kind: 'upper' });
  expect(reply.isError).toBe(false);
  expect(reply.structuredContent).not.toHaveProperty('errorCode');
  expect(reply.structuredContent['data']).toMatchObject({ revision: 5, error: '' });
});
