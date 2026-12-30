import { worldPoint } from '@house/project-model';
import type { Box, Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
/**
 * The ground an element takes, in its own frame. Furniture is placed by its centre, doors
 * and windows by one jamb with their width along y, everything else by a corner.
 */
export function extent(e: Element): Box {
  if (e.opening) return { x: -e.depth / 2, y: 0, right: e.depth / 2, bottom: e.width };
  const [x, y] = e.kind === 'furniture' ? [-e.width / 2, -e.depth / 2] : [0, 0];
  return { x, y, right: x + e.width, bottom: y + e.depth };
}
/** Its four corners where it stands, clockwise, or those of a frame this far around it. */
export function footprint(e: Element, around = 0): Point[] {
  const { x, y, right, bottom } = extent(e);
  const [west, north] = [x - around, y - around];
  const [east, south] = [right + around, bottom + around];
  return [
    { x: west, y: north },
    { x: east, y: north },
    { x: east, y: south },
    { x: west, y: south },
  ].map((p) => worldPoint(e, p));
}
export function middle(e: Element): Point {
  const { x, y, right, bottom } = extent(e);
  return worldPoint(e, { x: (x + right) / 2, y: (y + bottom) / 2 });
}
export function boundsOf(points: Point[]): Box {
  const xs = points.map((p): number => p.x);
  const ys = points.map((p): number => p.y);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
/** Quarter turns only: sides stay parallel to the sheet. */
export function isSquare(e: Element): boolean {
  return Math.abs(Math.sin((e.rotation * Math.PI) / 90)) < 1e-6;
}
