import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { applyBuildingCommand, commandDeliverySchema } from '@house/project-model';
import {
  acknowledgeCommand,
  activeWorkspace,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { proposalResult } from './mcp-proposals';
import { proposalLimits, proposalStats, stageProposal } from './mcp-proposal-store';
const idSchema = z.object({ changeSetId: z.string() });
const newCommand = { type: 'new' as const, upper: 0, basements: 0 };
let clock = Date.UTC(2027, 0, 1);
function deliver(text: string): void {
  const delivery = commandDeliverySchema.parse(JSON.parse(text));
  const state = activeWorkspace();
  if (!state) throw new Error('Missing fixture');
  const file = applyBuildingCommand(state.file, delivery.command);
  syncWorkspace(JSON.stringify({ ...state, file, revision: 5 }), deliver);
  acknowledgeCommand(JSON.stringify({ id: delivery.id, revision: 5, error: '' }));
}
function fixture(): void {
  const file = { version: 1, name: 'Ledger', elements: [] };
  syncWorkspace(JSON.stringify({ file, revision: 4, readOnly: false }), deliver);
}
beforeEach((): void => {
  vi.useFakeTimers({ toFake: ['Date'] });
  clock += 2 * 3_600_000;
  vi.setSystemTime(clock);
  fixture();
  setCommandAccess(true);
});
afterEach((): void => {
  vi.useRealTimers();
  setCommandAccess(false);
});
async function commit(key: string): Promise<unknown> {
  fixture();
  const draft = await proposalResult('house_preview_changes', {
    revision: 4,
    command: newCommand,
  });
  const changeSetId = idSchema.parse(draft).changeSetId;
  const args = { changeSetId, revision: 4, idempotencyKey: key };
  const receipt = await proposalResult('house_apply_changes', args);
  await proposalResult('house_discard_changes', { changeSetId });
  return receipt;
}
it('prunes the oldest receipts at the cap instead of locking apply out', async (): Promise<void> => {
  for (let index = 0; index < proposalLimits.ledger + 5; index += 1)
    expect(await commit(`key-${String(index)}`)).toHaveProperty('revision', 5);
  expect(proposalStats().ledger).toBe(proposalLimits.ledger);
});
it('drops receipts older than the ledger lifetime', async (): Promise<void> => {
  await commit('old-key');
  expect(proposalStats().ledger).toBe(1);
  vi.setSystemTime(clock + proposalLimits.ledgerTtlMs + 1);
  await commit('new-key');
  expect(proposalStats().ledger).toBe(1);
});
it('drops receipts when write access is revoked so an old key cannot replay', async (): Promise<void> => {
  const draft = await proposalResult('house_preview_changes', {
    revision: 4,
    command: newCommand,
  });
  const args = {
    changeSetId: idSchema.parse(draft).changeSetId,
    revision: 4,
    idempotencyKey: 'revoked',
  };
  await proposalResult('house_apply_changes', args);
  setCommandAccess(false);
  setCommandAccess(true);
  await commit('after-revoke');
  expect(proposalStats().ledger).toBe(1);
  await expect(proposalResult('house_apply_changes', args)).rejects.toThrow(
    'missing or expired',
  );
});
const byteState = { file: { version: 1 as const, name: 'Big', elements: [] } };
const byteSize = Buffer.byteLength(JSON.stringify(newCommand));
const byteLimits = { ...proposalLimits, bytes: byteSize * 3 };
function stage(id: string): void {
  stageProposal(id, { revision: 4, command: newCommand }, byteState, byteLimits);
}
it('bounds stored proposal bytes and counts only the command, not the documents', (): void => {
  for (const id of ['a', 'b', 'c']) stage(id);
  expect(proposalStats().bytes).toBe(byteSize * 3);
  expect(() => {
    stage('d');
  }).toThrow('Proposal memory limit');
  vi.setSystemTime(clock + proposalLimits.ttlMs + 1);
  stage('e');
  expect(proposalStats().bytes).toBe(byteSize);
});
it('keeps receipts only in memory: a restart forgets them (durability is B09)', async (): Promise<void> => {
  const args = { revision: 4, command: newCommand };
  const draft = await proposalResult('house_preview_changes', args);
  const apply = {
    changeSetId: idSchema.parse(draft).changeSetId,
    revision: 4,
    idempotencyKey: 'restart',
  };
  expect(await proposalResult('house_apply_changes', apply)).toHaveProperty(
    'revision',
    5,
  );
  vi.resetModules();
  const restarted = await import('./mcp-proposals');
  await expect(restarted.proposalResult('house_apply_changes', apply)).rejects.toThrow(
    'missing or expired',
  );
});
