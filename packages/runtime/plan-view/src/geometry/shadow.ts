import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
import { planSymbol } from '../symbols/symbol-kind';
import { objectHeight, shownHeight } from './object-height';
import { outlinePoints } from './outline-points';
/** One sun, from the top left: a metre of height throws this much shadow, right and down. */
export const SHADOW_PER_METRE = 0.22;
/**
 * Shape and shadow as one path in drawing units. Takes corners in metres, clockwise on
 * screen: every edge that faces away from the sun is swept along the shadow. All pieces
 * run clockwise too, so overlaps fill once.
 */
export function castShadow(outline: Point[], height: number): string {
  const reach = height * SHADOW_PER_METRE;
  const far = (p: Point): Point => ({ x: p.x + reach, y: p.y + reach });
  const swept = outline.flatMap((a, i): Point[][] => {
    const b = outline[(i + 1) % outline.length] ?? a;
    return b.x - a.x < b.y - a.y ? [[a, far(a), far(b), b]] : [];
  });
  return [outline, ...swept].map(closedPath).join('');
}
export function closedPath(points: Point[]): string {
  return `M${points.map((p): string => `${units(p.x)} ${units(p.y)}`).join('L')}z`;
}
const units = (metres: number): string => String(Math.round(metres * UNITS * 100) / 100);
const drawn = new WeakMap<Element, string>();
/** Shadow of a catalogue object. Kept per element: dragging one works out one again. */
export function objectShadow(e: Element): string {
  const known = drawn.get(e);
  if (known !== undefined) return known;
  const { body, top = '' } = planSymbol(e);
  const path = symbolOutlines(e, body + top)
    .map((shape) => castShadow(shape, shownHeight(e)))
    .join('');
  drawn.set(e, path);
  return path;
}
/** Outlines of a symbol in metres, where the element stands. */
export function symbolOutlines(e: Element, d: string): Point[][] {
  const place = (p: Point): Point => worldPoint(e, { x: p.x / UNITS, y: p.y / UNITS });
  return outlinePoints(d).map((shape) => shape.map(place));
}
/** Shadow of a post, a guard or a garden wall. */
export function postShadow(e: Element): string {
  return castShadow(cornersOf(e), shownHeight(e));
}
/** Corners of an element that is placed by its first corner, clockwise. */
export function cornersOf(e: Element): Point[] {
  return [
    { x: 0, y: 0 },
    { x: e.width, y: 0 },
    { x: e.width, y: e.depth },
    { x: 0, y: e.depth },
  ].map((p) => worldPoint(e, p));
}
/** Shadow of a tree, at its full height. */
export function plantShadow(e: Element): string {
  const radius = Math.min(e.width, e.depth) * 0.42;
  const { x, y } = plantCentre(e);
  const crown = Array.from({ length: 20 }, (_, i): Point => {
    const angle = (i / 10) * Math.PI;
    return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
  });
  return castShadow(crown, objectHeight(e));
}
/** Trees from the catalogue are placed by their centre, site planting by a corner. */
export function plantCentre(e: Element): Point {
  if (e.kind === 'furniture') return { x: e.x, y: e.y };
  return worldPoint(e, { x: e.width / 2, y: e.depth / 2 });
}
