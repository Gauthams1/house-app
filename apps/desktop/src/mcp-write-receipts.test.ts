import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  buildingCommandIssued,
  createEditorStore,
  editUndone,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { commandDeliverySchema, commandResultSchema } from '@house/project-model';
import type { ProjectFile, WriteChanges } from '@house/project-model';
import { defaultMcpPolicy } from '@house/desktop-bridge';
import {
  acknowledgeCommand,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { mcpCommandReply } from './mcp-command-reply';
import { mcpReply } from './mcp-protocol';
import { installMcpPolicy } from './mcp-policy-state';
interface Data extends WriteChanges {
  id: string;
  deliveryId: string;
  revision: number;
}
interface Reply {
  isError?: boolean;
  structuredContent: { data: Data & Record<string, unknown> };
}
let store: EditorStore;
const document = (): ProjectFile => {
  const { elements, building } = store.getState().workspace;
  return { version: 1, name: 'Receipts', elements, ...(building ? { building } : {}) };
};
function sync(): void {
  const state = store.getState().workspace;
  const body = { file: document(), revision: state.revision, readOnly: state.readOnly };
  syncWorkspace(JSON.stringify(body), (text) => {
    const delivery = commandDeliverySchema.parse(JSON.parse(text));
    store.dispatch(buildingCommandIssued(delivery));
    sync();
    const now = store.getState().workspace;
    const receipt = { id: delivery.id, revision: now.revision, error: now.commandError };
    acknowledgeCommand(JSON.stringify(receipt));
  });
}
async function rpc(name: string, args: Record<string, unknown>): Promise<Reply> {
  const params = { name, arguments: args };
  const body = { jsonrpc: '2.0', id: 1, method: 'tools/call', params };
  const reply = (await mcpCommandReply(body)) ?? mcpReply(body, document());
  return (reply as { result: Reply }).result;
}
const call = (name: string, args: Record<string, unknown>): Promise<Reply> =>
  rpc(name, { revision: store.getState().workspace.revision, ...args });
const ids = (reply: Reply): Pick<WriteChanges, 'created' | 'changed' | 'deleted'> => {
  const { created, changed, deleted } = reply.structuredContent.data;
  return { created, changed, deleted };
};
beforeEach(async () => {
  installMcpPolicy(defaultMcpPolicy());
  store = createEditorStore();
  sync();
  setCommandAccess(true);
  await call('house_create_building', { upper: 1, basements: 0 });
});
afterEach(() => {
  setCommandAccess(false);
});
it('names the created room, never the delivery id, and the id reads back', async () => {
  const reply = await call('house_create_room', { levelId: 'G' });
  const data = reply.structuredContent.data;
  expect(ids(reply)).toEqual({ created: ['R1'], changed: [], deleted: [] });
  expect(data.counts).toEqual({ created: 1, changed: 0, deleted: 0 });
  expect(data.id).toBe(data.deliveryId);
  expect(data.id).not.toBe('R1');
  expect(commandResultSchema.parse(data)).toMatchObject({ truncated: false });
  const read = await rpc('house_get_element', { id: 'R1' });
  expect(read).not.toHaveProperty('isError', true);
  expect(JSON.stringify(read)).toContain('New room');
});
it('lists new level ids and edited elements', async () => {
  const level = await call('house_add_level', { kind: 'basement' });
  expect(level.structuredContent.data.levels).toEqual({
    created: ['B1'],
    changed: [],
    deleted: [],
  });
  await call('house_create_room', { levelId: 'G' });
  const element = document().elements.find((e) => e.id === 'R1');
  const renamed = await call('house_update_element', {
    element: { ...element, name: 'Study' },
  });
  expect(ids(renamed)).toEqual({ created: [], changed: ['R1'], deleted: [] });
});
it('lists cascaded deletions and the furniture whose room link was cleared', async () => {
  await call('house_create_room', { levelId: 'G' });
  await call('house_add_door', { roomId: 'R1' });
  await call('house_add_window', { roomId: 'R1', wall: 'north' });
  const placed = await call('house_place_asset', {
    assetId: 'FUR-001-ALT',
    roomId: 'R1',
    levelId: 'G',
  });
  expect(ids(placed).created).toEqual(['F1']);
  const removed = await call('house_delete_element', { id: 'R1' });
  expect(ids(removed)).toEqual({
    created: [],
    changed: ['F1'],
    deleted: ['R1', 'D1', 'W1'],
  });
});
it('aggregates an atomic batch and keeps it one undo step', async () => {
  const before = document();
  const past = store.getState().workspace.past.length;
  const commands = [
    { type: 'room', levelId: 'G' },
    { type: 'room', levelId: 'G' },
    { type: 'window', roomId: 'R1', wall: 'north' },
  ];
  const reply = await call('house_command', { command: { type: 'batch', commands } });
  expect(ids(reply)).toEqual({ created: ['R1', 'R2', 'W1'], changed: [], deleted: [] });
  expect(store.getState().workspace.past).toHaveLength(past + 1);
  store.dispatch(editUndone());
  expect(document()).toEqual(before);
});
it('shares the same receipt shape when a staged proposal is applied', async () => {
  const command = { type: 'room', levelId: 'G' };
  const preview = await call('house_preview_changes', { command });
  const staged = preview.structuredContent.data as unknown as { changeSetId: string };
  const reply = await call('house_apply_changes', {
    changeSetId: staged.changeSetId,
    idempotencyKey: 'receipt-shape',
  });
  expect(ids(reply)).toEqual({ created: ['R1'], changed: [], deleted: [] });
  expect(reply.structuredContent.data.deliveryId).toBe(reply.structuredContent.data.id);
});
