import { assertCommandPermission } from './mcp-command-access';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { buildingRequestSchema, buildingRequestJsonSchema } from '@house/project-model';
import {
  executeBuildingRequest,
  activeWorkspace,
  modelProjectId,
  commandAccessEpoch,
} from './document-command-channel';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
interface Proposal {
  epoch: number;
  projectId?: string | undefined;
  revision: number;
  command: BuildingCommand;
  before: string;
  after: ProjectFile;
  expires: number;
}
const proposals = new Map<string, Proposal>();
const applied = new Map<string, { payload: string; result: Promise<unknown> }>();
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
export async function proposalResult(name: string, value: unknown): Promise<unknown> {
  if (name === 'house_preview_changes') return preview(value);
  if (name === 'house_apply_changes') return apply(value);
  if (name === 'house_discard_changes')
    return { discarded: proposals.delete(idSchema.parse(value).changeSetId) };
  return undefined;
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
  pruneProposals();
  if (proposals.size >= 100) throw new Error('Discard proposals before preparing more');
  proposals.set(changeSetId, {
    ...request,
    epoch: commandAccessEpoch(),
    projectId: state.projectId,
    before: JSON.stringify(state.file),
    after,
    expires: Date.now() + 600000,
  });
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
  const prior = applied.get(key);
  if (prior) {
    if (prior.payload !== payload)
      throw new Error('Idempotency key was reused with different arguments');
    return prior.result;
  }
  const proposal = applicable(request.changeSetId, request.revision);
  const result = executeBuildingRequest({
    revision: proposal.revision,
    projectId: proposal.projectId,
    command: proposal.command,
  });
  applied.set(key, { payload, result });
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

function applicable(id: string, revision: number): Proposal {
  const proposal = proposals.get(id);
  const state = activeWorkspace();
  if (!proposal || proposal.expires < Date.now())
    throw new Error('Proposal missing or expired');
  if (!matchesContext(proposal, revision, state))
    throw new Error('Stale proposal; prepare a new preview');
  if (applied.size >= 500)
    throw new Error('Operation ledger is full; check outcomes before restart');
  return proposal;
}

function pruneProposals(): void {
  for (const [id, proposal] of proposals) {
    if (proposal.expires < Date.now() || proposal.epoch !== commandAccessEpoch())
      proposals.delete(id);
  }
}

function matchesContext(
  proposal: Proposal,
  revision: number,
  state: ReturnType<typeof activeWorkspace>,
): boolean {
  return (
    !!state &&
    proposal.epoch === commandAccessEpoch() &&
    proposal.revision === revision &&
    state.revision === proposal.revision &&
    state.projectId === proposal.projectId &&
    JSON.stringify(state.file) === proposal.before
  );
}
