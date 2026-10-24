import assert from 'node:assert/strict';
const activeStatuses = new Set(['planned', 'partial', 'verification']);
const states = new Set(['planned', 'in-progress', 'blocked', 'completed']);
export function validateDeliveryPlan(plan, batches, tickets) {
  assert.equal(plan.schemaVersion, 1, 'Unsupported delivery plan version');
  const byId = new Map(batches.map((b) => [b.id, b]));
  assert.equal(byId.size, batches.length, 'Duplicate batch IDs');
  assert.deepEqual(
    plan.batchOrder,
    [...batches].sort((a, b) => a.order - b.order).map((b) => b.id),
    'Batch order must cover every batch once',
  );
  assert(byId.has(plan.defaultNextBatch), 'Unknown default next batch');
  for (const batch of batches) validateBatch(batch, byId);
  for (const batch of batches) visit(batch.id, byId, []);
  validateOwnership(batches, tickets);
  validateOptional(plan.optionalTicketIds, tickets);
}
function validateBatch(batch, byId) {
  assert(states.has(batch.state), `Unknown state in ${batch.id}`);
  assert.equal(batch.schemaVersion, 1, 'Unsupported batch version');
  assertStrings(batch.ticketIds, `${batch.id} tickets`);
  assertStrings(batch.entryCriteria, `${batch.id} entry criteria`);
  assertStrings(batch.exitCriteria, `${batch.id} exit criteria`);
  assert(batch.workItems.length > 0, `No commit checkpoints in ${batch.id}`);
  validateDependencies(batch, byId);
  validateWorkItems(batch);
  if (batch.state === 'completed') validateCompletion(batch);
}
function validateDependencies(batch, byId) {
  assert.equal(
    new Set(batch.dependsOn).size,
    batch.dependsOn.length,
    'Duplicate dependencies',
  );
  for (const id of batch.dependsOn) {
    assert(byId.has(id), `Unknown prerequisite ${id}`);
    assert.notEqual(id, batch.id, 'Batch depends on itself');
  }
}
function validateWorkItems(batch) {
  assert.equal(
    new Set(batch.workItems.map((w) => w.id)).size,
    batch.workItems.length,
    'Duplicate work item IDs',
  );
  for (const item of batch.workItems) {
    assert(item.id.startsWith(`${batch.id}.`), 'Work item belongs to another batch');
    assert(
      typeof item.scope === 'string' && item.scope.length > 10,
      'Work item needs concrete scope',
    );
    assertStrings(item.verify, `${item.id} verification`);
    assert(
      /^(feat|fix|refactor|perf|test|docs|build|chore|style|ci)(\([^)]+\))?: .+/.test(
        item.commit,
      ),
      'Use a Conventional Commit subject',
    );
    assert(item.commit.length <= 72, 'Commit subject exceeds 72 characters');
  }
}
function visit(id, byId, path) {
  assert(!path.includes(id), `Dependency cycle: ${[...path, id].join(' → ')}`);
  for (const dependency of byId.get(id).dependsOn) visit(dependency, byId, [...path, id]);
}
function validateOwnership(batches, tickets) {
  const active = tickets
    .filter((t) => activeStatuses.has(t.status))
    .map((t) => t.id)
    .sort();
  const owned = batches
    .filter((b) => b.state !== 'completed')
    .flatMap((b) => b.ticketIds);
  assert.equal(
    new Set(owned).size,
    owned.length,
    'Active ticket assigned to more than one batch',
  );
  assert.deepEqual(
    [...owned].sort(),
    active,
    'Every active ticket needs exactly one live owner; update the plan rather than restoring deleted tickets',
  );
}
function validateOptional(ids, tickets) {
  const deferred = tickets
    .filter((t) => t.status === 'deferred')
    .map((t) => t.id)
    .sort();
  assert.equal(new Set(ids).size, ids.length, 'Duplicate optional tickets');
  assert.deepEqual(
    [...ids].sort(),
    deferred,
    'Optional lane must match current deferred tickets',
  );
}
function validateCompletion(batch) {
  assertStrings(batch.evidence, `${batch.id} completion evidence`);
  assertStrings(batch.commits, `${batch.id} implementation commits`);
  assert(
    batch.commits.every((sha) => /^[a-f0-9]{7,40}$/.test(sha)),
    'Record real commit IDs',
  );
}
function assertStrings(values, label) {
  assert(
    Array.isArray(values) &&
      values.length > 0 &&
      values.every((v) => typeof v === 'string' && v.trim()),
    `Missing ${label}`,
  );
}
export function dependencyReadyBatches(batches) {
  const completed = new Set(
    batches.filter((b) => b.state === 'completed').map((b) => b.id),
  );
  return batches
    .filter((b) => b.state === 'planned' && b.dependsOn.every((id) => completed.has(id)))
    .sort((a, b) => a.order - b.order);
}
