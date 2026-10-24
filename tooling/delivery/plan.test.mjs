import { expect, it } from 'vitest';
import { readDeliveryPlan } from './read-plan.mjs';
import { dependencyReadyBatches, validateDeliveryPlan } from './validate-plan.mjs';
function batch(id, ticketId, order) {
  return {
    schemaVersion: 1,
    id,
    order,
    state: 'planned',
    ticketIds: [ticketId],
    dependsOn: [],
    entryCriteria: ['Existing commands validated'],
    exitCriteria: ['Native result recorded'],
    workItems: [
      {
        id: `${id}.1`,
        scope: 'Complete the actual vertical slice',
        commit: 'feat: deliver the bounded slice',
        verify: ['Atomic undo and reopen'],
      },
    ],
    evidence: [],
    commits: [],
  };
}
function fixture() {
  return {
    plan: {
      schemaVersion: 1,
      batchOrder: ['B1', 'B2'],
      defaultNextBatch: 'B1',
      optionalTicketIds: ['OPT'],
    },
    batches: [batch('B1', 'T1', 1), { ...batch('B2', 'T2', 2), dependsOn: ['B1'] }],
    tickets: [
      { id: 'T1', status: 'partial' },
      { id: 'T2', status: 'verification' },
      { id: 'OPT', status: 'deferred' },
    ],
  };
}
function verify(data) {
  validateDeliveryPlan(data.plan, data.batches, data.tickets);
}
it('covers the current backlog once and has a valid dependency graph', () => {
  expect(() => verify(readDeliveryPlan())).not.toThrow();
});
it('rejects duplicate ownership and omitted active tickets', () => {
  const data = fixture();
  data.batches[1].ticketIds = ['T1'];
  expect(() => verify(data)).toThrow('more than one');
  data.batches[1].ticketIds = [];
  expect(() => verify(data)).toThrow();
});
it('rejects unknown prerequisites and cycles', () => {
  const data = fixture();
  data.batches[0].dependsOn = ['missing'];
  expect(() => verify(data)).toThrow('Unknown prerequisite');
  data.batches[0].dependsOn = ['B2'];
  expect(() => verify(data)).toThrow('cycle');
});
it('does not call unmet entry checks ready or skip prerequisite completion', () => {
  const data = fixture();
  expect(dependencyReadyBatches(data.batches).map((b) => b.id)).toEqual(['B1']);
  data.batches[0].state = 'completed';
  expect(dependencyReadyBatches(data.batches).map((b) => b.id)).toEqual(['B2']);
});
it('requires evidence/commits for completion and never resurrects deleted completed tickets', () => {
  const data = fixture();
  data.batches[0].state = 'completed';
  data.tickets = data.tickets.filter((t) => t.id !== 'T1');
  expect(() => verify(data)).toThrow('evidence');
  data.batches[0].evidence = ['docs/evidence.md'];
  data.batches[0].commits = ['123abcd'];
  expect(() => verify(data)).not.toThrow();
});
it('rejects missing optional tickets and verification-free work items', () => {
  const data = fixture();
  data.plan.optionalTicketIds = [];
  expect(() => verify(data)).toThrow('Optional lane');
  data.plan.optionalTicketIds = ['OPT'];
  data.batches[0].workItems[0].verify = [];
  expect(() => verify(data)).toThrow('verification');
});
