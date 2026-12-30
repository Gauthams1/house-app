import { roomOf } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { boundsOf, footprint } from '../geometry/footprint';
/** Rooms whose north walls are this close stand in one row, in metres. */
const ROW = 1;
const kinds: Element['kind'][] = ['room', 'door', 'window', 'stair', 'void', 'furniture'];
/**
 * The order in which the arrow keys go through a floor. Room by room from the top left,
 * each with its doors, windows, stairs and furniture, then everything outside the rooms.
 */
export function elementOrder(elements: Element[]): Element[] {
  const rooms = inRows(elements.filter((e): boolean => e.kind === 'room'));
  const inside = new Map(rooms.map((r): [Element, Element[]] => [r, []]));
  const outside: Element[] = [];
  for (const e of elements) {
    if (e.kind === 'room') continue;
    const room = roomOf(e, rooms);
    (room ? inside.get(room) : outside)?.push(e);
  }
  const rank = (e: Element): number => kinds.indexOf(e.kind);
  return [
    ...rooms.flatMap((room) => [
      room,
      ...inRows(inside.get(room) ?? []).sort((a, b): number => rank(a) - rank(b)),
    ]),
    ...inRows(outside),
  ];
}
/** From the top row to the bottom row, each from left to right. */
function inRows(elements: Element[]): Element[] {
  const box = new Map(elements.map((e) => [e, boundsOf(footprint(e))]));
  const at = (e: Element, key: 'x' | 'y'): number => box.get(e)?.[key] ?? 0;
  const row = (e: Element): number => Math.round(at(e, 'y') / ROW);
  return [...elements].sort(
    (a, b): number =>
      row(a) - row(b) || at(a, 'x') - at(b, 'x') || at(a, 'y') - at(b, 'y'),
  );
}
/** Where the arrow keys go from an element, or from none. */
export function elementAfter(
  elements: Element[],
  from: Element | undefined,
  to: 'next' | 'previous' | 'first' | 'last',
): Element | undefined {
  const order = elementOrder(elements);
  if (to === 'first' || (!from && to === 'next')) return order[0];
  if (to === 'last' || !from) return order.at(-1);
  const at = order.findIndex((e): boolean => e.id === from.id);
  const next = at + (to === 'next' ? 1 : -1);
  return order[Math.max(0, Math.min(order.length - 1, next))];
}
