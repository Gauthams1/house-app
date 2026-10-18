import { expect, it } from 'vitest';
import { z } from 'zod';
import { proposalResult } from './mcp-proposals';
import { mcpCommandReply } from './mcp-command-reply';
import {
  syncWorkspace,
  setCommandAccess,
  acknowledgeCommand,
  activeWorkspace,
} from './document-command-channel';
import { commandDeliverySchema, applyBuildingCommand } from '@house/project-model';
const proposalSchema = z.object({ changeSetId: z.string() });
function fixture(projectId?: string): void {
  syncWorkspace(
    JSON.stringify({
      file: { version: 1, name: 'Fixture', elements: [] },
      projectId,
      revision: 4,
      readOnly: false,
    }),
    (text): void => {
      const delivery = commandDeliverySchema.parse(JSON.parse(text));
      const state = activeWorkspace();
      if (!state) throw new Error('Missing fixture');
      const file = applyBuildingCommand(state.file, delivery.command);
      syncWorkspace(JSON.stringify({ ...state, file, revision: 5 }), (): void => {
        return;
      });
      acknowledgeCommand(JSON.stringify({ id: delivery.id, revision: 5, error: '' }));
    },
  );
}
it('previews without mutation, commits once and deduplicates retries', async (): Promise<void> => {
  fixture();
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      revision: 4,
      command: { type: 'new', upper: 2, basements: 1 },
    }),
  );
  expect(activeWorkspace()?.file.building).toBeUndefined();
  setCommandAccess(true);
  const args = { ...draft, revision: 4, idempotencyKey: 'fixture-apply' };
  const first = await proposalResult('house_apply_changes', args);
  expect(first).toHaveProperty('revision', 5);
  expect(await proposalResult('house_apply_changes', args)).toEqual(first);
  expect(activeWorkspace()?.file.building?.levels).toHaveLength(4);
  setCommandAccess(false);
});
it('rejects stale and discarded proposals before delivery', async (): Promise<void> => {
  fixture();
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  );
  await expect(
    proposalResult('house_apply_changes', {
      ...draft,
      revision: 3,
      idempotencyKey: 'stale',
    }),
  ).rejects.toThrow('Stale');
  await proposalResult('house_discard_changes', draft);
  await expect(
    proposalResult('house_apply_changes', {
      ...draft,
      revision: 4,
      idempotencyKey: 'discarded',
    }),
  ).rejects.toThrow('missing');
});
it('reports disabled proposal writes as MCP errors', async (): Promise<void> => {
  fixture();
  setCommandAccess(false);
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  );
  const result = await mcpCommandReply({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'house_apply_changes',
      arguments: { ...draft, revision: 4, idempotencyKey: 'disabled' },
    },
  });
  expect(result).toHaveProperty('result.isError', true);
});

it('rejects a proposal from a different project even with identical geometry and revision', async (): Promise<void> => {
  fixture('first-project');
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      projectId: 'first-project',
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  );
  fixture('second-project');
  setCommandAccess(true);
  await expect(
    proposalResult('house_apply_changes', {
      ...draft,
      revision: 4,
      idempotencyKey: 'cross-project',
    }),
  ).rejects.toThrow('Stale');
  expect(activeWorkspace()?.file.building).toBeUndefined();
  setCommandAccess(false);
});
it('scopes idempotency keys to the project that owns the proposal', async (): Promise<void> => {
  expect(await applyInProject('ledger-first')).toHaveProperty('revision', 5);
  expect(await applyInProject('ledger-second')).toHaveProperty('revision', 5);
  expect(activeWorkspace()?.projectId).toBe('ledger-second');
  setCommandAccess(false);
});
async function applyInProject(projectId: string): Promise<unknown> {
  fixture(projectId);
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      projectId,
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  );
  setCommandAccess(true);
  return proposalResult('house_apply_changes', {
    ...draft,
    revision: 4,
    idempotencyKey: 'same-key-different-projects',
  });
}

it('revokes pending previews when access stops, even if the same project and revision reopen', async (): Promise<void> => {
  fixture('revocation-fixture');
  const draft = proposalSchema.parse(
    await proposalResult('house_preview_changes', {
      projectId: 'revocation-fixture',
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  );
  setCommandAccess(false);
  setCommandAccess(true);
  await expect(
    proposalResult('house_apply_changes', {
      ...draft,
      revision: 4,
      idempotencyKey: 'revoked-preview',
    }),
  ).rejects.toThrow('Stale proposal');
  expect(activeWorkspace()?.file.building).toBeUndefined();
  setCommandAccess(false);
});
