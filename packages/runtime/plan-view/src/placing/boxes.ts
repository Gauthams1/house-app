import { roomBounds } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
export interface Size {
  width: number;
  depth: number;
}
/** Box around a rectangle that is turned in steps of 90 degrees. */
export function boxAround(centre: Point, size: Size, rotation = 0): Box {
  const across = rotation % 180 === 0;
  const w = (across ? size.width : size.depth) / 2;
  const d = (across ? size.depth : size.width) / 2;
  return { x: centre.x - w, y: centre.y - d, right: centre.x + w, bottom: centre.y + d };
}
export function boxBetween(a: Point, b: Point): Box {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
  };
}
/** The corner that an element with this rotation is placed by. */
export function cornerOf({ x, y, right, bottom }: Box, rotation: number): Point {
  return {
    x: rotation === 90 || rotation === 180 ? right : x,
    y: rotation === 180 || rotation === 270 ? bottom : y,
  };
}
export const movedBy = (box: Box, dx: number, dy: number): Box => ({
  x: box.x + dx,
  y: box.y + dy,
  right: box.right + dx,
  bottom: box.bottom + dy,
});
export const middleOf = (b: Box): Point => ({
  x: (b.x + b.right) / 2,
  y: (b.y + b.bottom) / 2,
});
export const contains = (box: Box, { x, y }: Point): boolean =>
  x >= box.x && y >= box.y && x <= box.right && y <= box.bottom;
export const fits = (box: Box, outer: Box): boolean =>
  box.right - box.x <= outer.right - outer.x + 1e-6 &&
  box.bottom - box.y <= outer.bottom - outer.y + 1e-6;
/** Moves a box into another one as far as it fits. */
export function into(box: Box, outer: Box): Box {
  const shift = (from: number, to: number, low: number, high: number): number =>
    Math.max(low - from, Math.min(0, high - to));
  return movedBy(
    box,
    shift(box.x, box.right, outer.x, outer.right),
    shift(box.y, box.bottom, outer.y, outer.bottom),
  );
}
/** Keeps a piece inside as long as its middle is. Further out it goes where it is held. */
export const keptIn = (box: Box, outer: Box | undefined): Box =>
  outer && contains(outer, middleOf(box)) ? into(box, outer) : box;
/** The floor of a room between the faces of its walls. */
export function clearBox(room: Element): Box {
  return inset(roomBounds(room), wallHalf(room));
}
export const wallHalf = (room: Element): number => (room.finishes?.thickness ?? 0.12) / 2;
export const inset = (b: Box, by: number): Box => ({
  x: b.x + by,
  y: b.y + by,
  right: b.right - by,
  bottom: b.bottom - by,
});
