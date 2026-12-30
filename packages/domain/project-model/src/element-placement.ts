import { objectBox } from './building/placement-bounds';
import type { ModelElement } from './element-schema';
import { elementCentre } from './room-contents';
import { draggedElement } from './spatial-edits';
import type { Point } from './spatial-geometry';
/** Rounds away what binary fractions add: 7.8, not 7.799999999999999. */
const tidy = (value: number): number => Math.round(value * 1e6) / 1e6;
/** Upper left corner of the footprint as it lies on the plan, turned or not. */
export function drawnCorner(e: ModelElement): Point {
  const { x, y } = objectBox(e);
  return { x: tidy(x), y: tidy(y) };
}
/** Lays the element down with the upper left corner of its footprint at `corner`. */
export function movedTo(
  e: ModelElement,
  corner: Partial<Point>,
  all: ModelElement[],
): ModelElement {
  const from = objectBox(e);
  const point = {
    x: tidy(e.x + (corner.x ?? from.x) - from.x),
    y: tidy(e.y + (corner.y ?? from.y) - from.y),
  };
  return draggedElement(e, point, all);
}
/** Gives the element another size. The upper left corner stays where it is. */
export function resized(
  e: ModelElement,
  size: Partial<Pick<ModelElement, 'width' | 'depth'>>,
  all: ModelElement[],
): ModelElement {
  const { x, y } = objectBox(e);
  return movedTo({ ...e, ...size }, { x, y }, all);
}
/** Turns the element about its middle. */
export function turnedTo(e: ModelElement, rotation: number): ModelElement {
  const [from, to] = [elementCentre(e), elementCentre({ ...e, rotation })];
  return {
    ...e,
    rotation,
    x: tidy(e.x + from.x - to.x),
    y: tidy(e.y + from.y - to.y),
  };
}
