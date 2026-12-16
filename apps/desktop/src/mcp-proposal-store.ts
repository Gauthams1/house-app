import { createHash } from 'node:crypto';
import { activeWorkspace, commandAccessEpoch } from './document-command-channel';
import { ReceiptLedger } from './mcp-receipt-ledger';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
export const proposalLimits = {
  count: 100,
  bytes: 4_000_000,
  ttlMs: 600_000,
  ledger: 500,
  ledgerTtlMs: 3_600_000,
};
type Limits = typeof proposalLimits;
interface Stats {
  proposals: number;
  bytes: number;
  ledger: number;
}
interface Claimed {
  revision: number;
  projectId?: string | undefined;
  command: BuildingCommand;
}
interface Proposal {
  epoch: number;
  projectId?: string | undefined;
  revision: number;
  command: BuildingCommand;
  beforeHash: string;
  bytes: number;
  expires: number;
}
export function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}
export interface ProposalStoreDeps {
  now: () => number;
  epoch: () => number;
  workspace: () => ReturnType<typeof activeWorkspace>;
  limits: Limits;
}
export class ProposalStore {
  private readonly proposals = new Map<string, Proposal>();
  private readonly receipts: ReceiptLedger;
  constructor(private readonly deps: ProposalStoreDeps) {
    this.receipts = new ReceiptLedger(deps);
  }
  stats(): Stats {
    return {
      proposals: this.proposals.size,
      bytes: this.storedBytes(),
      ledger: this.receipts.size(),
    };
  }
  // Only a hash of the "before" document is kept: apply needs equality, not the
  // text. The previewed "after" is returned to the caller and never read again.
  stage(
    id: string,
    request: { revision: number; command: BuildingCommand },
    state: { projectId?: string | undefined; file: ProjectFile },
    limits: Limits = this.deps.limits,
  ): void {
    const bytes = Buffer.byteLength(JSON.stringify(request.command));
    this.prune();
    if (this.proposals.size >= limits.count)
      throw new Error('Discard proposals before preparing more');
    if (this.storedBytes() + bytes > limits.bytes)
      throw new Error(
        'Proposal memory limit reached; discard proposals before preparing more',
      );
    this.proposals.set(id, {
      revision: request.revision,
      command: request.command,
      epoch: this.deps.epoch(),
      projectId: state.projectId,
      beforeHash: sha256(JSON.stringify(state.file)),
      bytes,
      expires: this.deps.now() + limits.ttlMs,
    });
  }
  discard(id: string): boolean {
    return this.proposals.delete(id);
  }
  claim(id: string, revision: number): Claimed {
    const proposal = this.proposals.get(id);
    if (!proposal || proposal.expires < this.deps.now())
      throw new Error('Proposal missing or expired');
    if (!this.matchesContext(proposal, revision))
      throw new Error('Stale proposal; prepare a new preview');
    return proposal;
  }
  recall(key: string, payload: string): Promise<unknown> | undefined {
    return this.receipts.recall(key, payload);
  }
  record(
    key: string,
    payload: string,
    result: Promise<unknown>,
    limits: Limits = this.deps.limits,
  ): void {
    this.receipts.record(key, payload, result, limits.ledger);
  }
  private storedBytes(): number {
    let total = 0;
    for (const proposal of this.proposals.values()) total += proposal.bytes;
    return total;
  }
  private prune(): void {
    for (const [id, proposal] of this.proposals) {
      if (proposal.expires < this.deps.now() || proposal.epoch !== this.deps.epoch())
        this.proposals.delete(id);
    }
  }
  private matchesContext(proposal: Proposal, revision: number): boolean {
    const state = this.deps.workspace();
    return (
      !!state &&
      proposal.epoch === this.deps.epoch() &&
      proposal.revision === revision &&
      state.revision === proposal.revision &&
      state.projectId === proposal.projectId &&
      sha256(JSON.stringify(state.file)) === proposal.beforeHash
    );
  }
}
export function createProposalStore(
  deps: Partial<ProposalStoreDeps> = {},
): ProposalStore {
  return new ProposalStore({
    now: (): number => Date.now(),
    epoch: (): number => commandAccessEpoch(),
    workspace: (): ReturnType<typeof activeWorkspace> => activeWorkspace(),
    limits: proposalLimits,
    ...deps,
  });
}
const defaultStore = createProposalStore();
export function proposalStats(): Stats {
  return defaultStore.stats();
}
export function stageProposal(
  id: string,
  request: { revision: number; command: BuildingCommand },
  state: { projectId?: string | undefined; file: ProjectFile },
  limits?: Limits,
): void {
  defaultStore.stage(id, request, state, limits);
}
export function discardProposal(id: string): boolean {
  return defaultStore.discard(id);
}
export function claimProposal(id: string, revision: number): Claimed {
  return defaultStore.claim(id, revision);
}
export function recallApplied(
  key: string,
  payload: string,
): Promise<unknown> | undefined {
  return defaultStore.recall(key, payload);
}
export function recordApplied(
  key: string,
  payload: string,
  result: Promise<unknown>,
  limits?: Limits,
): void {
  defaultStore.record(key, payload, result, limits);
}
