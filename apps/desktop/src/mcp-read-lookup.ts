const finders: Record<string, { noun: string; tool: string }> = {
  level: { noun: 'level', tool: 'house_list_levels' },
  room: { noun: 'room', tool: 'house_list_rooms' },
  element: { noun: 'element', tool: 'house_list_elements' },
  asset: { noun: 'catalog asset', tool: 'house_list_assets' },
  material: { noun: 'catalog material', tool: 'house_list_materials' },
};
const SAMPLE = 12;
export type LookupKind = keyof typeof finders;
/** Find an item by id or fail with a message that says how to find valid ids. */
export function requiredById<T extends { id: string }>(
  items: T[],
  id: string | undefined,
  kind: LookupKind,
): T {
  const item = items.find((e): boolean => e.id === id);
  if (item) return item;
  const found = finders[kind] ?? { noun: 'item', tool: 'the matching list tool' };
  const sample = items.slice(0, SAMPLE).map((e): string => e.id);
  const known = items.length
    ? ` Valid ids (${String(items.length)}${items.length > SAMPLE ? `, first ${String(SAMPLE)}` : ''}): ${sample.join(', ')}.`
    : ` There are no ${found.noun}s in this project yet.`;
  throw new Error(
    `No ${found.noun} with id "${id ?? ''}".${known} List ids with ${found.tool}.`,
  );
}
