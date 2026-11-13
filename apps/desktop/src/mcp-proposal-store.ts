import { createHash } from 'node:crypto';
import { activeWorkspace, commandAccessEpoch } from './document-command-channel';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
export const proposalLimits = {
  count: 100,
  bytes: 4_000_000,
  ttlMs: 600_000,
  ledger: 500,
  ledgerTtlMs: 3_600_000,
};
type Limits = typeof proposalLimits;
interface Proposal {
  epoch: number;
  projectId?: string | undefined;
  revision: number;
  command: BuildingCommand;
  beforeHash: string;
  bytes: number;
  expires: number;
}
interface Entry {
  payload: string;
  result: Promise<unknown>;
  epoch: number;
  at: number;
}
const proposals = new Map<string, Proposal>();
const ledger = new Map<string, Entry>();
export function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}
export function proposalStats(): { proposals: number; bytes: number; ledger: number } {
  return { proposals: proposals.size, bytes: storedBytes(), ledger: ledger.size };
}
function storedBytes(): number {
  let total = 0;
  for (const proposal of proposals.values()) total += proposal.bytes;
  return total;
}
function pruneProposals(): void {
  for (const [id, proposal] of proposals) {
    if (proposal.expires < Date.now() || proposal.epoch !== commandAccessEpoch())
      proposals.delete(id);
  }
}
// Only a hash of the "before" document is kept: apply needs equality, not the
// text. The previewed "after" is returned to the caller and never read again.
export function stageProposal(
  id: string,
  request: { revision: number; command: BuildingCommand },
  state: { projectId?: string | undefined; file: ProjectFile },
  limits: Limits = proposalLimits,
): void {
  const bytes = Buffer.byteLength(JSON.stringify(request.command));
  pruneProposals();
  if (proposals.size >= limits.count)
    throw new Error('Discard proposals before preparing more');
  if (storedBytes() + bytes > limits.bytes)
    throw new Error(
      'Proposal memory limit reached; discard proposals before preparing more',
    );
  proposals.set(id, {
    revision: request.revision,
    command: request.command,
    epoch: commandAccessEpoch(),
    projectId: state.projectId,
    beforeHash: sha256(JSON.stringify(state.file)),
    bytes,
    expires: Date.now() + limits.ttlMs,
  });
}
export function discardProposal(id: string): boolean {
  return proposals.delete(id);
}
export function claimProposal(
  id: string,
  revision: number,
): { revision: number; projectId?: string | undefined; command: BuildingCommand } {
  const proposal = proposals.get(id);
  if (!proposal || proposal.expires < Date.now())
    throw new Error('Proposal missing or expired');
  if (!matchesContext(proposal, revision))
    throw new Error('Stale proposal; prepare a new preview');
  return proposal;
}
function matchesContext(proposal: Proposal, revision: number): boolean {
  const state = activeWorkspace();
  return (
    !!state &&
    proposal.epoch === commandAccessEpoch() &&
    proposal.revision === revision &&
    state.revision === proposal.revision &&
    state.projectId === proposal.projectId &&
    sha256(JSON.stringify(state.file)) === proposal.beforeHash
  );
}
function live(entry: Entry): boolean {
  return (
    entry.epoch === commandAccessEpoch() &&
    Date.now() - entry.at <= proposalLimits.ledgerTtlMs
  );
}
export function recallApplied(
  key: string,
  payload: string,
): Promise<unknown> | undefined {
  const entry = ledger.get(key);
  if (entry && !live(entry)) ledger.delete(key);
  const current = ledger.get(key);
  if (!current) return undefined;
  if (current.payload !== payload)
    throw new Error('Idempotency key was reused with different arguments');
  return current.result;
}
// Only a delivered, committed receipt stays under its key. A rejected or
// failed outcome is forgotten so the caller can retry once the cause is fixed;
// the revision and "before" hash checks still refuse a second commit.
export function recordApplied(
  key: string,
  payload: string,
  result: Promise<unknown>,
  limits: Limits = proposalLimits,
): void {
  for (const [name, entry] of ledger) if (!live(entry)) ledger.delete(name);
  while (ledger.size >= limits.ledger) ledger.delete(ledger.keys().next().value ?? '');
  const entry = { payload, result, epoch: commandAccessEpoch(), at: Date.now() };
  ledger.set(key, entry);
  const forget = (): void => {
    if (ledger.get(key) === entry) ledger.delete(key);
  };
  void result.then((outcome): void => {
    if (!committed(outcome)) forget();
  }, forget);
}
function committed(outcome: unknown): boolean {
  return (
    typeof outcome === 'object' &&
    outcome !== null &&
    'revision' in outcome &&
    typeof outcome.revision === 'number' &&
    !('error' in outcome && outcome.error)
  );
}
