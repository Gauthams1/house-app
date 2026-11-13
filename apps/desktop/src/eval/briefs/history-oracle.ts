import { isDeepStrictEqual } from 'node:util';
import type { CallRecord } from '../harness.test-support';
import type { Receipt } from '../agent';
import { check } from './types';
import type { Check, World } from './types';

/** Accepted writes in call order: the replies that carry a delivery id. */
export function receiptsOf(
  log: CallRecord[],
): { tool: string; args: unknown; r: Receipt }[] {
  return log.flatMap((entry) => {
    const data = entry.reply.structured['data'] as Partial<Receipt> | undefined;
    const accepted = !entry.reply.isError && typeof data?.deliveryId === 'string';
    return accepted ? [{ tool: entry.tool, args: entry.args, r: data as Receipt }] : [];
  });
}
function isBatch(args: unknown): boolean {
  return (args as { command?: { type?: string } }).command?.type === 'batch';
}
/** Revision steps per accepted write: 1 for an edit, 0 for a no-op, nothing else. */
function revisionSteps(world: World): { batch: boolean; step: number }[] {
  let previous = world.baseline.revision;
  return receiptsOf(world.harness.log).map(({ args, r }) => {
    const step = r.revision - previous;
    previous = r.revision;
    return { batch: isBatch(args), step };
  });
}
export function historyChecks(world: World): Check[] {
  const writes = revisionSteps(world);
  const steps = writes.map((w) => w.step);
  const batches = writes.filter((w) => w.batch).map((w) => w.step);
  const edits = steps.filter((s) => s === 1).length;
  const snap = world.harness.snapshot();
  return [
    check(
      'every accepted write is one undo step or a no-op',
      steps.every((s) => s === 0 || s === 1),
      `${String(steps.length)} writes, steps ${[...new Set(steps)].join('/')}`,
    ),
    check(
      'a batch of commands is exactly one undo entry',
      batches.every((s) => s === 1),
      `${String(batches.length)} batch writes, each ${batches.join('/') || 'n/a'} step`,
    ),
    check(
      'undo history length equals the edits made',
      snap.undoEntries === edits && snap.revision - world.baseline.revision === edits,
      `${String(snap.undoEntries)} entries for ${String(edits)} edits`,
    ),
  ];
}
/** Every id a write created resolves through a read tool, unless a later write deleted it. */
export async function createdIdChecks(world: World): Promise<Check[]> {
  const receipts = receiptsOf(world.harness.log).map((e) => e.r);
  const created = receipts.flatMap((r) => r.created);
  const deleted = new Set(receipts.flatMap((r) => r.deleted));
  const missing: string[] = [];
  for (const id of created.filter((c) => !deleted.has(c)))
    if ((await world.harness.call('house_get_element', { id })).isError) missing.push(id);
  return [
    check(
      "every write's created id resolves with house_get_element",
      created.length > 0 && missing.length === 0,
      `${String(created.length)} created ids, unresolved: ${missing.join(',') || 'none'}`,
    ),
  ];
}
/** Undo every entry; the document must equal the project the agent started from. */
export function undoBaselineCheck(world: World): Check {
  while (world.harness.snapshot().undoEntries > 0) world.harness.undo();
  const now = world.harness.snapshot();
  const same =
    isDeepStrictEqual(now.elements, world.baseline.elements) &&
    isDeepStrictEqual(now.building, world.baseline.building);
  return check(
    'undoing every entry restores the baseline exactly',
    same,
    `${String(now.elements.length)} elements, building ${now.building ? 'present' : 'absent'}`,
  );
}
