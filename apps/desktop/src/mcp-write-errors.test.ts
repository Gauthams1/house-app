import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { commandDeliverySchema, defaultBuilding } from '@house/project-model';
import { defaultMcpPolicy } from '@house/desktop-bridge';
import { mcpCommandReply } from './mcp-command-reply';
import { installMcpPolicy } from './mcp-policy-state';
import {
  acknowledgeCommand,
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
it('names the valid values for a mistyped command type in a few hundred bytes', async () => {
  const reply = await call('house_command', {
    revision: 4,
    command: { type: 'rooom', levelId: 'G' },
  });
  expect(reply.isError).toBe(true);
  expect(reply.structuredContent).toMatchObject({ errorCode: 'INVALID_ARGUMENTS' });
  expect(text(reply).length).toBeLessThan(450); // raw Zod JSON was 1,866 bytes
  expect(text(reply)).toContain('command.type: got "rooom", expected one of');
  for (const type of ['room', 'doorway', 'window', 'level-add', 'batch'])
    expect(reply.structuredContent['valid']).toContain(type);
});
it('reports the path of each bad field, including inside a batch', async () => {
  const batch = [
    { type: 'room', levelId: 'G' },
    { type: 'move', x: 'a', y: 1 },
  ];
  const reply = await call('house_command', {
    revision: '4',
    command: { type: 'batch', commands: batch },
  });
  expect(text(reply)).toContain('revision: expected number, got "4"');
  expect(text(reply)).toContain('command.commands[1].x: expected number, got "a"');
  const named = await call('house_add_window', { revision: 4, roomId: 'R1', wall: 'up' });
  expect(text(named)).toContain(
    'wall: got "up", expected one of north, east, south, west',
  );
  expect(named.structuredContent['valid']).toEqual(['north', 'east', 'south', 'west']);
});
it('states the current revision and the read to call on a stale write', async () => {
  sync();
  setCommandAccess(true);
  const reply = await call('house_add_level', { revision: 2, kind: 'upper' });
  expect(reply.isError).toBe(true);
  expect(reply.structuredContent).toMatchObject({
    errorCode: 'STALE_REVISION',
    currentRevision: 4,
    revisionKind: 'document',
    readWith: 'house_get_building',
  });
  expect(text(reply)).toMatch(
    /Stale revision: you sent 2 but the document revision is now 4/,
  );
  expect(text(reply)).toContain('retry with revision 4');
  expect(deliveries).toEqual([]);
});
const addLevel = { revision: 4, kind: 'upper' };
it('keeps the specific reason when a tool is hidden', async () => {
  const hidden = defaultMcpPolicy();
  hidden.disabledTools = ['house_add_level'];
  installMcpPolicy(hidden);
  const reply = await call('house_add_level', addLevel);
  expect(reply.structuredContent).toMatchObject({ errorCode: 'PERMISSION_DENIED' });
  expect(text(reply)).toContain('Hidden by this tool’s exposure switch');
});
it('keeps the specific reason when a category is denied', async () => {
  const levels = defaultMcpPolicy();
  levels.scopes.levels.write = false;
  installMcpPolicy(levels);
  const reply = await call('house_add_level', addLevel);
  expect(reply.structuredContent).toMatchObject({ errorCode: 'PERMISSION_DENIED' });
  expect(text(reply)).toContain('Write access denied: levels');
});
it('denies a command whose target category is not permitted, naming it', async () => {
  sync();
  setCommandAccess(true);
  const levels = defaultMcpPolicy();
  levels.scopes.levels.write = false;
  installMcpPolicy(levels);
  const reply = await call('house_command', {
    revision: 4,
    command: { type: 'level-add', kind: 'upper' },
  });
  expect(reply.structuredContent).toMatchObject({ errorCode: 'PERMISSION_DENIED' });
  expect(text(reply)).toContain('MCP write access denied: levels');
  expect(text(reply)).toContain('Settings > Connections');
});
it('reports unknown tools and unknown ids as NOT_FOUND with the list to call', async () => {
  const tool = await call('house_nope', {});
  expect(tool.structuredContent).toMatchObject({ errorCode: 'NOT_FOUND' });
  sync();
  setCommandAccess(true);
  const room = await call('house_add_door', { revision: 4, roomId: 'R9' });
  expect(room.structuredContent).toMatchObject({ errorCode: 'NOT_FOUND' });
  expect(text(room)).toContain('roomId "R9" matches no room');
  expect(text(room)).toContain('house_list_rooms');
});
it('flags rejected commands and says which batch step failed', async () => {
  sync();
  setCommandAccess(true);
  const moved = await call('house_move_building', { revision: 4, x: 190, y: 1 });
  expect(moved.structuredContent).toMatchObject({ errorCode: 'COMMAND_REJECTED' });
  expect(text(moved)).toContain(
    'move: House footprint must stay inside the plot setbacks.',
  );
  const batch = [
    { type: 'room', levelId: 'G' },
    { type: 'doorway', roomId: 'R9' },
  ];
  const reply = await call('house_command', {
    revision: 4,
    command: { type: 'batch', commands: batch },
  });
  expect(reply.structuredContent).toMatchObject({ errorCode: 'NOT_FOUND' });
  expect(text(reply)).toContain('Batch rejected, nothing applied: commands[1] (doorway)');
});
