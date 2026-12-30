import type { Element, RootState } from '@house/editor-state';
type Building = RootState['workspace']['building'];
/** How many elements are named before the rest is only counted. */
const NAMED = 3;
/** The elements that are this item or carry it as a finish, with the floor they are on. */
export function itemUses(id: string, elements: Element[], building: Building): string {
  const uses = elements.filter((e) =>
    [e.assetId, e.material, e.finishes?.interior, e.finishes?.exterior].includes(id),
  );
  if (!uses.length) return 'No matching items';
  const floor = (e: Element): string =>
    building?.levels.find((level) => level.id === (e.levelId ?? 'G'))?.name ?? '';
  const names = uses
    .slice(0, NAMED)
    .map((e) => [e.name, floor(e)].filter(Boolean).join(', '));
  const rest = uses.length - NAMED;
  return [...names, ...(rest > 0 ? [`${String(rest)} more`] : [])].join(' · ');
}
interface ScheduleRow {
  id: string;
  cells: string[];
}
/** The columns of the element schedule that say what an element is, in readable words. */
export function scheduleRows(elements: Element[], building: Building): ScheduleRow[] {
  const floors = new Map(building?.levels.map((l): [string, string] => [l.id, l.name]));
  return elements.map((e) => {
    const floor = floors.get(e.levelId ?? 'G') ?? 'Ground';
    const size = [e.width, e.depth].map((metres) => metres.toFixed(2));
    return { id: e.id, cells: [floor, e.name, elementType(e), ...size] };
  });
}
function elementType(e: Element): string {
  const type = e.architecture?.type ?? e.kind;
  return type.charAt(0).toUpperCase() + type.slice(1);
}
