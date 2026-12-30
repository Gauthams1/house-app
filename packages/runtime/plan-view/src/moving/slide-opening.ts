import { containsPoint, resolveOpening, walls, worldPoint } from '@house/project-model';
import type { Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { tidy } from '../figures/apply-figure';
import { clamp } from '../figures/figure-line';
import { middle } from '../geometry/footprint';
import { openingWall } from '../geometry/opening-wall';
import type { OpeningWall } from '../geometry/opening-wall';
import { pullsOn } from './pulls';
import type { Axis, Pull } from './pulls';
import { guidesOn, strongestPull, toMillimetre, toStep } from './snap';
import type { Placement, Ruler } from './snap';
/** A wall of the room, and where the opening would sit on it. */
interface Spot {
  opening: Element;
  wall: OpeningWall;
  offset: number;
  away: number;
}
/**
 * Slides a door or window along the nearest wall of its room, by its middle. It stops at
 * the ends of the wall and at other openings, and lines up with what is in the room.
 */
export function slideOpening(e: Element, by: Point, ruler: Ruler): Placement {
  const { elements } = ruler.floor;
  const from = middle(e);
  const spot = nearestWall(e, { x: from.x + by.x, y: from.y + by.y }, elements);
  if (!spot) return { next: e, guides: [] };
  const { x, y } = spot.wall.along;
  const axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
  const { wish, pulls } = ruler.free
    ? { wish: toMillimetre(spot.offset), pulls: [] }
    : drawnTo(spot, axis, ruler);
  const offset = freeOffset(wish, e.width, spot.wall) ?? spot.offset;
  const next = leadingTo(setAt(spot.opening, tidy(offset), elements), elements);
  return { next, guides: guidesOn(axis, next, pulls) };
}
/** Where the things in the room pull an opening to, or else the next step on the wall. */
function drawnTo(
  { opening, wall, offset }: Spot,
  axis: Axis,
  { floor, scale }: Ruler,
): { wish: number; pulls: Pull[] } {
  // Along a slanted wall nothing lines up.
  if (Math.abs(wall.along[axis]) < 0.999) return { wish: toStep(offset), pulls: [] };
  const held = setAt(opening, offset, floor.elements);
  const pulls = pullsOn(axis, held, floor, scale);
  const shift = strongestPull(axis, held, pulls);
  const wish = shift === undefined ? toStep(offset) : offset + shift * wall.along[axis];
  return { wish, pulls };
}
function setAt(e: Element, offset: number, elements: Element[]): Element {
  return e.opening
    ? resolveOpening({ ...e, opening: { ...e.opening, offset } }, elements)
    : e;
}
function nearestWall(e: Element, held: Point, elements: Element[]): Spot | undefined {
  const { opening } = e;
  const room = elements.find((r): boolean => r.id === opening?.roomId);
  if (!opening || !room) return undefined;
  return walls
    .flatMap((side): Spot[] => {
      const hostWallId = room.wallBindings?.[side];
      const moved = { ...e, opening: { ...opening, wall: side, hostWallId } };
      const wall = openingWall(moved, elements);
      if (!wall || freeOffset(0, e.width, wall) === undefined) return [];
      const [x, y] = [held.x - wall.start.x, held.y - wall.start.y];
      const along = clamp(x * wall.along.x + y * wall.along.y, 0, wall.length);
      const gap = Math.hypot(x - wall.along.x * along, y - wall.along.y * along);
      // At a corner the opening stays on its own wall a little longer.
      const away = gap - (side === opening.wall ? STAY : 0);
      const offset = clamp(along - e.width / 2, 0, wall.length - e.width);
      return [{ opening: moved, wall, offset, away }];
    })
    .sort((a, b): number => a.away - b.away)[0];
}
const STAY = 0.15;
/** The free place on a wall that is closest to the wish. */
export function freeOffset(
  wish: number,
  width: number,
  { length, taken }: Pick<OpeningWall, 'length' | 'taken'>,
): number | undefined {
  const most = length - width;
  const isFree = (at: number): boolean =>
    at > -1e-6 &&
    at < most + 1e-6 &&
    taken.every((t) => at + width < t.offset + 1e-6 || at > t.offset + t.width - 1e-6);
  return [
    clamp(wish, 0, most),
    ...taken.flatMap((t) => [t.offset - width, t.offset + t.width]),
  ]
    .filter(isFree)
    .sort((a, b): number => Math.abs(a - wish) - Math.abs(b - wish))[0];
}
/** A door leads to the room behind it, wherever it has moved. */
function leadingTo(e: Element, elements: Element[]): Element {
  const { opening } = e;
  if (e.kind !== 'door' || !opening) return e;
  const sides = [-0.3, 0.3].map((x) => worldPoint(e, { x, y: e.width / 2 }));
  const next = elements.find(
    (r): boolean =>
      r.kind === 'room' &&
      r.id !== opening.roomId &&
      sides.some((p) => containsPoint(r, p)),
  );
  if (next?.id === opening.destinationId) return e;
  return { ...e, opening: { ...opening, destinationId: next?.id } };
}
