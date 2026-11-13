import { expect, it } from 'vitest';
import { buildingRequestSchema } from '@house/project-model';
import { mcpReply } from './mcp-protocol';
import { mcpCommandReply } from './mcp-command-reply';
import { ToolError, invalidArguments, isZodError, staleRevision } from './mcp-errors';
import { flattenZodError } from './mcp-zod-errors';
interface Rpc {
  id: unknown;
  error?: { code: number; message: string; data?: unknown };
  result?: unknown;
}
const rpc = (body: unknown): Rpc => mcpReply(body, undefined) as Rpc;
it('uses -32601 only for an unknown method', () => {
  const reply = rpc({ jsonrpc: '2.0', id: 1, method: 'nope/nothing' });
  expect(reply.error).toMatchObject({ code: -32601 });
  expect(reply.error?.message).toContain('nope/nothing');
  expect(rpc({ jsonrpc: '2.0', id: 2, method: 'ping' }).error).toBeUndefined();
});
it('uses -32600 for a malformed request and replies with a null id', () => {
  for (const body of [{ method: 'ping' }, 'text', null, { jsonrpc: '2.0', method: 3 }]) {
    const reply = rpc(body);
    expect(reply.error).toMatchObject({ code: -32600 });
    expect(reply.id).toBeNull();
  }
  expect(rpc({ jsonrpc: '2.0', id: {}, method: 'ping' }).error?.code).toBe(-32600);
});
it('uses -32602 for invalid tools/call params and unknown tool names', () => {
  const call = (params: unknown): Rpc =>
    rpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params });
  expect(call(undefined).error?.code).toBe(-32602);
  expect(call({ name: 7 }).error?.code).toBe(-32602);
  expect(call({ name: 'house_project', arguments: [] }).error?.code).toBe(-32602);
  const unknown = call({ name: 'delete_element' });
  expect(unknown.error).toMatchObject({ code: -32602, data: { errorCode: 'NOT_FOUND' } });
  expect(unknown.error?.message).toContain('tools/list');
});
it('never answers a notification, even an unknown one', () => {
  expect(mcpReply({ jsonrpc: '2.0', method: 'notifications/cancelled' }, undefined)).toBe(
    undefined,
  );
});
it('rejects a command call with a bad id as -32600 instead of an HTTP failure', async () => {
  const reply = (await mcpCommandReply({
    jsonrpc: '2.0',
    id: {},
    method: 'tools/call',
    params: { name: 'house_command', arguments: {} },
  })) as Rpc;
  expect(reply.error?.code).toBe(-32600);
  expect(reply.id).toBeNull();
});
function flatten(input: unknown): string[] {
  const parsed = buildingRequestSchema.safeParse(input);
  if (parsed.success || !isZodError(parsed.error)) throw new Error('Expected failure');
  return flattenZodError(parsed.error, input).lines;
}
it('flattens Zod issues into concise path lines', () => {
  expect(flatten({ revision: 1, command: { type: 'room' } })).toEqual([
    'command.levelId: required, expected string',
  ]);
  expect(flatten({ revision: 1, command: { type: 'room', levelId: 'G', x: 1 } })).toEqual(
    ['command: unknown key "x"'],
  );
  expect(flatten({ revision: 1 })).toEqual(['command: required, expected object']);
  expect(flatten('nope')).toEqual(['(input): expected object, got "nope"']);
});
it('keeps bounds messages and caps very long lists', () => {
  const element = { id: 'R1', name: 'x', kind: 'room', x: 500, y: 1, width: 1, depth: 1 };
  const lines = flatten({ revision: 1, command: { type: 'element', element } });
  expect(lines).toContain('command.element.x: Too big: expected number to be <=100');
  expect(lines.some((line) => line.startsWith('command.element.rotation'))).toBe(true);
  const many = Array.from({ length: 12 }, () => ({ type: 'room' }));
  const capped = flatten({ revision: 1, command: { type: 'batch', commands: many } });
  expect(capped).toHaveLength(7);
  expect(capped.at(-1)).toBe('(6 more problems)');
});
it('describes stale app revisions as the app counter, not the document counter', () => {
  const error = staleRevision('app', 1, 9);
  expect(error.message).toContain('Stale app revision: you sent 1');
  expect(error.message).toContain('house_get_app_state');
  expect(error.message).toContain('not the document revision');
  expect(error.detail.data).toMatchObject({ currentRevision: 9, revisionKind: 'app' });
});
it('keeps invalid-argument text one readable block and exposes valid values', () => {
  const input = { revision: 1, command: { type: 'rooom' } };
  const parsed = buildingRequestSchema.safeParse(input);
  if (parsed.success) throw new Error('Expected failure');
  const error = invalidArguments('house_command', parsed.error, input);
  expect(error).toBeInstanceOf(ToolError);
  expect(error.message).toMatch(/^Invalid arguments for house_command: command\.type/);
  expect(error.detail.valid).toContain('room');
});
