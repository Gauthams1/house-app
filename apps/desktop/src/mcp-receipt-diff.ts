import type { ProjectFile, WriteChanges } from '@house/project-model';
interface IdChanges {
  created: string[];
  changed: string[];
  deleted: string[];
}
const MAX_IDS = 100;
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown): unknown => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return item;
    return Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)));
  });
}
function diffById(
  before: readonly { id: string }[],
  after: readonly { id: string }[],
): IdChanges {
  const old = new Map(before.map((e): [string, string] => [e.id, canonical(e)]));
  const next = new Map(after.map((e): [string, string] => [e.id, canonical(e)]));
  return {
    created: [...next.keys()].filter((id): boolean => !old.has(id)),
    changed: [...next]
      .filter(([id, value]) => old.has(id) && old.get(id) !== value)
      .map(([id]) => id),
    deleted: [...old.keys()].filter((id): boolean => !next.has(id)),
  };
}
// Element and level ids a write created, changed or deleted, from before/after files.
// Side effects count: a moved room lists its carried furniture; deleting a room lists
// its doors and windows.
export function receiptChanges(before: ProjectFile, after: ProjectFile): WriteChanges {
  const elements = diffById(before.elements, after.elements);
  const levels = diffById(before.building?.levels ?? [], after.building?.levels ?? []);
  const counts = {
    created: elements.created.length,
    changed: elements.changed.length,
    deleted: elements.deleted.length,
  };
  return {
    created: elements.created.slice(0, MAX_IDS),
    changed: elements.changed.slice(0, MAX_IDS),
    deleted: elements.deleted.slice(0, MAX_IDS),
    levels,
    counts,
    truncated: Object.values(counts).some((n): boolean => n > MAX_IDS),
  };
}
