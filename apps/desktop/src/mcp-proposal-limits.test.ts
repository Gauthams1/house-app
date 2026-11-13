import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { defaultMcpPolicy, deniedMcpPolicy } from '@house/desktop-bridge';
import { applyBuildingCommand, commandDeliverySchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import {
  acknowledgeCommand,
  activeWorkspace,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { installMcpPolicy } from './mcp-policy-state';
import { proposalResult } from './mcp-proposals';
import { proposalLimits, proposalStats } from './mcp-proposal-store';
const idSchema = z.object({ changeSetId: z.string() });
const empty: ProjectFile = { version: 1, name: 'Fixture', elements: [] };
const newCommand = { type: 'new' as const, upper: 0, basements: 0 };
let deliveries = 0;
let mode: 'commit' | 'reject' = 'commit';
let clock = Date.UTC(2026, 0, 1);
function deliver(text: string): void {
  deliveries += 1;
  const delivery = commandDeliverySchema.parse(JSON.parse(text));
  const state = activeWorkspace();
  if (!state) throw new Error('Missing fixture');
  if (mode === 'reject') {
    const error = 'Renderer rejected the command';
    acknowledgeCommand(JSON.stringify({ id: delivery.id, revision: 4, error }));
  } else {
    const file = applyBuildingCommand(state.file, delivery.command);
    syncWorkspace(JSON.stringify({ ...state, file, revision: 5 }), deliver);
    acknowledgeCommand(JSON.stringify({ id: delivery.id, revision: 5, error: '' }));
  }
}
function fixture(file: ProjectFile = empty): void {
  syncWorkspace(JSON.stringify({ file, revision: 4, readOnly: false }), deliver);
}
beforeEach((): void => {
  vi.useFakeTimers({ toFake: ['Date'] });
  clock += 2 * 3_600_000;
  vi.setSystemTime(clock);
  deliveries = 0;
  mode = 'commit';
  installMcpPolicy(defaultMcpPolicy());
  fixture();
});
afterEach((): void => {
  vi.useRealTimers();
  setCommandAccess(false);
});
async function preview(command: object = newCommand): Promise<string> {
  const draft = await proposalResult('house_preview_changes', { revision: 4, command });
  return idSchema.parse(draft).changeSetId;
}
function apply(changeSetId: string, idempotencyKey: string): Promise<unknown> {
  return proposalResult('house_apply_changes', {
    changeSetId,
    revision: 4,
    idempotencyKey,
  });
}
it('retries a rejected apply with the same key once the write grant is restored', async (): Promise<void> => {
  setCommandAccess(false);
  const id = await preview();
  await expect(apply(id, 'retry-key')).rejects.toThrow('Model writes are disabled');
  setCommandAccess(true);
  expect(await apply(id, 'retry-key')).toHaveProperty('revision', 5);
  expect(deliveries).toBe(1);
});
it('retries after a permission denial is reverted, and a different payload may reuse the key', async (): Promise<void> => {
  setCommandAccess(true);
  const first = await preview();
  const second = await preview();
  installMcpPolicy(deniedMcpPolicy());
  await expect(apply(first, 'policy-key')).rejects.toThrow('MCP read access denied');
  expect(deliveries).toBe(0);
  installMcpPolicy(defaultMcpPolicy());
  expect(await apply(second, 'policy-key')).toHaveProperty('revision', 5);
});
it('does not replay a renderer rejection: the same key runs again', async (): Promise<void> => {
  setCommandAccess(true);
  const id = await preview();
  mode = 'reject';
  expect(await apply(id, 'renderer-key')).toHaveProperty(
    'error',
    expect.stringContaining('rejected'),
  );
  mode = 'commit';
  await vi.waitFor((): void => {
    expect(proposalStats().ledger).toBe(0);
  });
  expect(await apply(id, 'renderer-key')).toHaveProperty('revision', 5);
  expect(deliveries).toBe(2);
});
it('replays a committed receipt without delivering again and refuses a changed payload', async (): Promise<void> => {
  setCommandAccess(true);
  const id = await preview();
  const other = await preview();
  const receipt = await apply(id, 'commit-key');
  expect(await apply(id, 'commit-key')).toBe(receipt);
  expect(deliveries).toBe(1);
  await expect(apply(other, 'commit-key')).rejects.toThrow(
    'reused with different arguments',
  );
  await expect(apply(id, 'other-key')).rejects.toThrow('Stale proposal');
});
it('expires a proposal ten minutes after preview and not a millisecond sooner', async (): Promise<void> => {
  setCommandAccess(true);
  const early = await preview();
  const late = await preview();
  vi.setSystemTime(clock + proposalLimits.ttlMs);
  expect(await apply(early, 'at-limit')).toHaveProperty('revision', 5);
  vi.setSystemTime(clock + proposalLimits.ttlMs + 1);
  await expect(apply(late, 'past-limit')).rejects.toThrow('missing or expired');
});
it('rejects a same-revision apply when the document text changed since preview', async (): Promise<void> => {
  setCommandAccess(true);
  const id = await preview();
  fixture({ ...empty, name: 'Edited elsewhere' });
  await expect(apply(id, 'hash-key')).rejects.toThrow('Stale proposal');
  expect(deliveries).toBe(0);
});
it('caps staged proposals at 100 and frees capacity on discard and expiry', async (): Promise<void> => {
  const ids: string[] = [];
  for (let index = 0; index < proposalLimits.count; index += 1) ids.push(await preview());
  await expect(preview()).rejects.toThrow('Discard proposals');
  await proposalResult('house_discard_changes', { changeSetId: ids[0] });
  await preview();
  await expect(preview()).rejects.toThrow('Discard proposals');
  vi.setSystemTime(clock + proposalLimits.ttlMs + 1);
  await preview();
  expect(proposalStats().proposals).toBe(1);
});
