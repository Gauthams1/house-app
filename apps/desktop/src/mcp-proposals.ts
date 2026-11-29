import { assertCommandPermission } from './mcp-command-access';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { buildingRequestSchema, buildingRequestJsonSchema } from '@house/project-model';
import {
  executeBuildingRequest,
  activeWorkspace,
  modelProjectId,
} from './document-command-channel';
import {
  claimProposal,
  discardProposal,
  recallApplied,
  recordApplied,
  stageProposal,
} from './mcp-proposal-store';
const reference = z
  .object({
    changeSetId: z.uuid(),
    revision: z.number().int().nonnegative(),
    idempotencyKey: z.string().min(1).max(80),
  })
  .strict();
const idSchema = z.object({ changeSetId: z.uuid() }).strict();
export const proposalTools = [
  {
    name: 'house_preview_changes',
    description: 'Validate a staged atomic command without changing the document',
    inputSchema: buildingRequestJsonSchema,
    annotations: { readOnlyHint: true },
  },
  {
    name: 'house_apply_changes',
    description:
      'Apply an exact expiring change set once; retries use the same idempotency key',
    inputSchema: z.toJSONSchema(reference),
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: 'house_discard_changes',
    description: 'Discard a staged proposal without changing the document',
    inputSchema: z.toJSONSchema(idSchema),
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
];
const proposalHandlers: Record<string, (value: unknown) => unknown> = {
  house_preview_changes: (value) => preview(value),
  house_apply_changes: (value) => apply(value),
  house_discard_changes: (value) => ({
    discarded: discardProposal(idSchema.parse(value).changeSetId),
  }),
};
export async function proposalResult(name: string, value: unknown): Promise<unknown> {
  if (!Object.hasOwn(proposalHandlers, name)) return undefined;
  return await proposalHandlers[name]?.(value);
}
function preview(value: unknown): object {
  const request = buildingRequestSchema.parse(value);
  const state = activeWorkspace();
  if (state?.revision !== request.revision)
    throw new Error('Stale revision or missing project');
  if (request.projectId !== undefined && request.projectId !== state.projectId)
    throw new Error('Active project changed.');
  const after = assertCommandPermission(request.command, state.file);
  const changeSetId = randomUUID();
  stageProposal(changeSetId, request, state);
  return {
    changeSetId,
    projectId: state.projectId,
    revision: state.revision,
    expiresInSeconds: 600,
    before: state.file,
    after,
  };
}
async function apply(value: unknown): Promise<unknown> {
  const request = reference.parse(value);
  const { payload, key } = applicationIdentity(request);
  const prior = recallApplied(key, payload);
  if (prior) return prior;
  const proposal = claimProposal(request.changeSetId, request.revision);
  const result = executeBuildingRequest({
    revision: proposal.revision,
    projectId: proposal.projectId,
    command: proposal.command,
  });
  recordApplied(key, payload, result);
  return result;
}
function applicationIdentity(request: { idempotencyKey: string }): {
  payload: string;
  key: string;
} {
  return {
    payload: JSON.stringify(request),
    key: JSON.stringify([modelProjectId(), request.idempotencyKey]),
  };
}
