import {
  containsPoint,
  objectBox,
  roomBounds,
  swingDirection,
  worldPoint,
} from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { clearBoxes } from './clear-box';
/** Kept clear of wall faces and of furniture, in metres. */
const WALL_GAP = 0.12;
const OBJECT_GAP = 0.04;
export interface Size {
  width: number;
  height: number;
}
/** Free rectangles of a room's floor. `open` also leaves out the sweep of its doors. */
export interface ClearFloor {
  open: Box[];
  furnished: Box[];
}
interface Known {
  objects: Element[];
  floor: ClearFloor;
}
const cache = new WeakMap<Element, Known>();
/** Unchanged rooms keep their result while something elsewhere on the floor is dragged. */
export function clearFloor(room: Element, elements: Element[]): ClearFloor {
  const area = inset(roomBounds(room), WALL_GAP);
  const objects = elements.filter((e): boolean => blocks(e) && overlaps(area, taken(e)));
  const known = cache.get(room);
  if (known && sameItems(known.objects, objects)) return known.floor;
  const fixed = objects.filter((e): boolean => e.kind !== 'door');
  const furnished = search(room, area, fixed.map(taken));
  const floor = {
    open:
      fixed.length === objects.length
        ? furnished
        : search(room, area, objects.map(taken)),
    furnished,
  };
  cache.set(room, { objects, floor });
  return floor;
}
/** What stays free of these rectangles when other boxes are laid on them. */
export function without(free: Box[], taken: Box[]): Box[] {
  let left = free;
  for (const box of taken) left = left.flatMap((b) => around(b, box));
  return left;
}
function around(b: Box, box: Box): Box[] {
  if (!overlaps(b, box)) return [b];
  return [
    { ...b, right: box.x },
    { ...b, x: box.right },
    { ...b, bottom: box.y },
    { ...b, y: box.bottom },
  ].filter((part): boolean => part.right > part.x && part.bottom > part.y);
}
/** Place for text of this size that is closest to the middle of the room, if any. */
export function nearestSpot(room: Box, boxes: Box[], text: Size): Point | undefined {
  const middle = { x: (room.x + room.right) / 2, y: (room.y + room.bottom) / 2 };
  let best: Point | undefined;
  let distance = Infinity;
  for (const box of boxes) {
    if (box.right - box.x < text.width || box.bottom - box.y < text.height) continue;
    const at = {
      x: within(middle.x, box.x + text.width / 2, box.right - text.width / 2),
      y: within(middle.y, box.y + text.height / 2, box.bottom - text.height / 2),
    };
    const away = Math.hypot(at.x - middle.x, at.y - middle.y);
    if (away < distance) [best, distance] = [at, away];
  }
  return best;
}
function within(target: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, target));
}
/** Lists of the very same objects: whatever was worked out from one holds for the other. */
export function sameItems(a: Element[], b: Element[]): boolean {
  return a.length === b.length && a.every((e, i): boolean => e === b[i]);
}
function search(room: Element, area: Box, objects: Box[]): Box[] {
  const step = Math.max(0.1, Math.sqrt(room.width * room.depth) / 60);
  const slanted = Math.abs(room.rotation % 90) > 1e-6;
  const boxes = clearBoxes(area, step, (x, y): boolean => {
    const inside = (b: Box): boolean => x > b.x && x < b.right && y > b.y && y < b.bottom;
    return objects.some(inside) || (slanted && !containsPoint(room, { x, y }));
  });
  return boxes.filter((b): boolean => !boxes.some((o) => o !== b && contains(o, b)));
}
function contains(outer: Box, inner: Box): boolean {
  return (
    outer.x <= inner.x &&
    outer.y <= inner.y &&
    outer.right >= inner.right &&
    outer.bottom >= inner.bottom
  );
}
function inset(box: Box, by: number): Box {
  return { x: box.x + by, y: box.y + by, right: box.right - by, bottom: box.bottom - by };
}
export function overlaps(a: Box, b: Box): boolean {
  return a.right > b.x && a.x < b.right && a.bottom > b.y && a.y < b.bottom;
}
const solidKinds = ['furniture', 'stair', 'ramp', 'void', 'door'];
function blocks(e: Element): boolean {
  return solidKinds.includes(e.kind) || e.architecture?.type === 'column';
}
/** Floor an object needs: its footprint, or for a door the square its leaf sweeps. */
function taken(e: Element): Box {
  return inset(e.kind === 'door' ? doorSweep(e) : objectBox(e), -OBJECT_GAP);
}
/** Square that a door needs to open. */
export function doorSweep(door: Element): Box {
  const reach = swingDirection(door.opening) * door.width;
  const end = worldPoint(door, { x: reach, y: door.width });
  return {
    x: Math.min(door.x, end.x),
    y: Math.min(door.y, end.y),
    right: Math.max(door.x, end.x),
    bottom: Math.max(door.y, end.y),
  };
}
