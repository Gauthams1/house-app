import { expect, it } from 'vitest';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
import { createProposalStore, proposalLimits } from './mcp-proposal-store';
import type { ProposalStoreDeps } from './mcp-proposal-store';

const command: BuildingCommand = { type: 'new', upper: 0, basements: 0 };
const file: ProjectFile = { version: 1, name: 'Store', elements: [] };
const request = { revision: 4, command };

interface Harness {
  clock: { now: number; epoch: number; revision: number };
  deps: Partial<ProposalStoreDeps>;
}

function harness(limits = proposalLimits): Harness {
  const clock = { now: 1_000, epoch: 1, revision: 4 };
  const deps: Partial<ProposalStoreDeps> = {
    now: (): number => clock.now,
    epoch: (): number => clock.epoch,
    workspace: () => ({ file, revision: clock.revision, readOnly: false }),
    limits,
  };
  return { clock, deps };
}

it('keeps proposals and receipts isolated per store', () => {
  const a = createProposalStore(harness().deps);
  const b = createProposalStore(harness().deps);
  a.stage('p', request, { file });
  a.record('k', 'payload', Promise.resolve({ revision: 5 }));
  expect(a.stats()).toMatchObject({ proposals: 1, ledger: 1 });
  expect(b.stats()).toEqual({ proposals: 0, bytes: 0, ledger: 0 });
  expect(() => b.claim('p', 4)).toThrow('missing or expired');
  expect(b.recall('k', 'payload')).toBeUndefined();
  expect(a.claim('p', 4)).toMatchObject({ revision: 4, command });
});

it('expires proposals and receipts from the injected clock and epoch', () => {
  const { clock, deps } = harness();
  const store = createProposalStore(deps);
  store.stage('p', request, { file });
  clock.now += proposalLimits.ttlMs + 1;
  expect(() => store.claim('p', 4)).toThrow('missing or expired');
  store.record('k', 'payload', Promise.resolve({ revision: 5 }));
  expect(store.recall('k', 'payload')).toBeDefined();
  clock.epoch += 1;
  expect(store.recall('k', 'payload')).toBeUndefined();
  expect(store.stats().ledger).toBe(0);
});

it('refuses a stale proposal when the injected workspace drifts', () => {
  const { clock, deps } = harness();
  const store = createProposalStore(deps);
  store.stage('p', request, { file });
  clock.revision = 5;
  expect(() => store.claim('p', 4)).toThrow('Stale proposal');
});

it('enforces the limits the store is built with', () => {
  const store = createProposalStore(harness({ ...proposalLimits, count: 2 }).deps);
  store.stage('a', request, { file });
  store.stage('b', request, { file });
  expect(() => {
    store.stage('c', request, { file });
  }).toThrow('Discard proposals before preparing more');
  expect(store.discard('a')).toBe(true);
  store.stage('c', request, { file });
  expect(store.stats().proposals).toBe(2);
});

it('rejects an idempotency key reused with different arguments', () => {
  const store = createProposalStore(harness().deps);
  store.record('k', 'one', Promise.resolve({ revision: 5 }));
  expect(() => store.recall('k', 'two')).toThrow('reused with different arguments');
});
