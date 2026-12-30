import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
import { planSymbol } from '../symbols/symbol-kind';
import { outlinePoints } from './outline-points';
import { CUT_HEIGHT } from './wall-runs';
/** One sun, from the top left: a metre of height throws this much shadow, right and down. */
const PER_METRE = 0.22;
/**
 * Shape and shadow as one path in drawing units. Takes corners in metres, clockwise on
 * screen: every edge that faces away from the sun is swept along the shadow. All pieces
 * run clockwise too, so overlaps fill once.
 */
export function castShadow(outline: Point[], height: number): string {
  const reach = height * PER_METRE;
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
/** Height that throws a shadow indoors: nothing above the cut is there. */
export function shownHeight(e: Element): number {
  return Math.min(e.height ?? 0.8, CUT_HEIGHT);
}
const drawn = new WeakMap<Element, string>();
/** Shadow of a catalogue object. Kept per element: dragging one works out one again. */
export function objectShadow(e: Element): string {
  const known = drawn.get(e);
  if (known !== undefined) return known;
  const { body, top = '' } = planSymbol(e);
  const path = outlinePoints(body + top)
    .map((shape) => {
      const place = (p: Point): Point =>
        worldPoint(e, { x: p.x / UNITS, y: p.y / UNITS });
      return castShadow(shape.map(place), shownHeight(e));
    })
    .join('');
  drawn.set(e, path);
  return path;
}
