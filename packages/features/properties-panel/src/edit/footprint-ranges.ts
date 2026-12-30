import type { Element } from '@house/editor-state';
import { drawnCorner, objectBox, traitsOf } from '@house/project-model';
import type { Building } from '@house/project-model';
import { LEAST, range } from '@house/editor-react';
import type { Range } from '@house/editor-react';
export interface Surroundings {
  elements: Element[];
  building?: Building | undefined;
}
type Span = readonly [from: number, to: number];
/** The rectangle an element has to stay in, and how a sentence about it begins. */
interface Bounds {
  why: string;
  x: Span;
  y: Span;
}
function spansOf(e: Element, margin = 0): Pick<Bounds, 'x' | 'y'> {
  const box = objectBox(e);
  return {
    x: [box.x + margin, box.right - margin],
    y: [box.y + margin, box.bottom - margin],
  };
}
function boundsOf(e: Element, { elements, building }: Surroundings): Bounds | undefined {
  if (e.kind === 'void') {
    const host = elements.find((r): boolean => r.id === e.roomId);
    return host && { why: 'Inside its room it can be', ...spansOf(host, LEAST) };
  }
  if (!building) return undefined;
  const { footprint: f, plot } = building;
  return e.kind === 'room'
    ? {
        why: 'Inside the house it can be',
        x: [f.x, f.x + f.width],
        y: [f.y, f.y + f.depth],
      }
    : { why: 'Inside the plot it can be', x: [0, plot.width], y: [0, plot.depth] };
}
/** Where the drawn corner may lie. What is outside already may stay there. */
export function positionRange(e: Element, axis: 'x' | 'y', around: Surroundings): Range {
  const [now, end] = spansOf(e)[axis];
  const bounds = boundsOf(e, around);
  const [from, to] = bounds?.[axis] ?? [-Infinity, Infinity];
  // The stored point, which may be the middle, reaches 100 m from the origin.
  const shift = now - e[axis];
  const lo = Math.max(from, shift - 100);
  const hi = Math.min(to - (end - now), shift + 100);
  return range(bounds?.why ?? 'Enter', Math.min(lo, now), Math.max(hi, now));
}
/** How far the doors and windows of a room reach along its width or depth. */
function reachOfOpenings(room: Element, key: 'width' | 'depth', all: Element[]): number {
  const walls = key === 'width' ? ['north', 'south'] : ['east', 'west'];
  return all.reduce(
    (reach, { opening, width }): number =>
      opening?.roomId === room.id && walls.includes(opening.wall)
        ? Math.max(reach, opening.offset + width)
        : reach,
    0,
  );
}
/** Space from the drawn corner to the end of the bounds; unknown for odd angles. */
function spaceFor(
  e: Element,
  key: 'width' | 'depth',
  around: Surroundings,
): { why: string; size: number } | undefined {
  const bounds = boundsOf(e, around);
  if (!bounds || e.rotation % 90 !== 0) return undefined;
  const corner = drawnCorner(e);
  const axis = (e.rotation % 180 === 0) === (key === 'width') ? 'x' : 'y';
  return { why: bounds.why, size: Math.max(bounds[axis][1] - corner[axis], e[key]) };
}
export function sizeRange(
  e: Element,
  key: 'width' | 'depth',
  around: Surroundings,
): Range {
  const most = traitsOf(e).cappedFootprint ? 20 : 200;
  const space = spaceFor(e, key, around);
  const reach = reachOfOpenings(e, key, around.elements);
  const hi = Math.min(most, space?.size ?? most);
  if (reach > LEAST) return range('With its doors and windows it can be', reach, hi);
  return range(space && space.size < most ? space.why : 'Enter', LEAST, hi);
}
