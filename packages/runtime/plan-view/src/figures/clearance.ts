import { localPoint, worldPoint } from '@house/project-model';
import type { Box, Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { extent, footprint } from '../geometry/footprint';
import { objectHeight } from '../geometry/object-height';
import { thicknessAt } from '../geometry/wall-runs';
import type { WallRun } from '../geometry/wall-runs';
import { layerOf } from '../shapes/plan-layer';
import type { PlanLayer } from '../shapes/plan-layer';
/** Sides of an object in its own frame. Furniture stands with its back to y = 0. */
export const sides = ['back', 'right', 'front', 'left'] as const;
export type Side = (typeof sides)[number];
/** Which way each side looks, in degrees from the object's own x axis. */
export const sideTurns: Record<Side, number> = {
  right: 0,
  front: 90,
  left: 180,
  back: 270,
};
export function isSide(key: string): key is Side {
  return key in sideTurns;
}
export interface Clearance {
  side: Side;
  /** Free floor between this side and the first thing in front of it, in metres. */
  distance: number;
  /** Stretch of the side, in the object's own frame, that this distance holds for. */
  from: number;
  to: number;
}
/** Seen from one side: how far out, and where along that side. */
interface Seen {
  out: number;
  along: number;
}
/** Further away than this, nothing is in the way. */
const REACH = 6;
/** Pieces may overlap by this much and still count as touching. */
const TOUCH = 0.02;
const EDGE = 0.005;
const look: Record<Side, (p: Point, own: Box) => Seen> = {
  back: (p, own) => ({ out: own.y - p.y, along: p.x }),
  right: (p, own) => ({ out: p.x - own.right, along: p.y }),
  front: (p, own) => ({ out: p.y - own.bottom, along: p.x }),
  left: (p, own) => ({ out: own.x - p.x, along: p.y }),
};
/** Clear distances to the nearest wall or object on each side, the shortest first. */
export function clearances(
  e: Element,
  floor: { elements: Element[]; runs: WallRun[] },
): Clearance[] {
  const own = extent(e);
  const around = solids(e, floor).map((shape) => shape.map((p) => localPoint(e, p)));
  return sides
    .flatMap((side): Clearance[] => nearestOn(side, own, around))
    .sort((a, b): number => a.distance - b.distance);
}
function nearestOn(side: Side, own: Box, around: Point[][]): Clearance[] {
  const upright = side === 'left' || side === 'right';
  const [low, high] = upright ? [own.y, own.bottom] : [own.x, own.right];
  const see = (p: Point): Seen => look[side](p, own);
  return around
    .flatMap((shape): Clearance[] =>
      nearestEdge(side, strip(shape.map(see), low + EDGE, high - EDGE)),
    )
    .sort((a, b): number => {
      // A wall comes in pieces that are equally far away: the longest one counts.
      const nearer = a.distance - b.distance;
      return Math.abs(nearer) > EDGE ? nearer : b.to - b.from - (a.to - a.from);
    })
    .slice(0, 1);
}
function nearestEdge(side: Side, seen: Seen[]): Clearance[] {
  const out = Math.min(...seen.map((p): number => p.out));
  if (!seen.length || out < -TOUCH || out > REACH) return [];
  const edge = seen.filter((p): boolean => p.out < out + EDGE).map((p) => p.along);
  const [from, to] = [Math.min(...edge), Math.max(...edge)];
  return [{ side, distance: Math.max(0, out), from, to }];
}
/** The part of a shape that lies straight in front of a side, by its corners. */
function strip(shape: Seen[], low: number, high: number): Seen[] {
  return shape.flatMap((a, i): Seen[] => {
    const b = shape[(i + 1) % shape.length] ?? a;
    const crossings = [low, high]
      .filter((edge): boolean => (a.along - edge) * (b.along - edge) < 0)
      .map((edge): Seen => {
        const share = (edge - a.along) / (b.along - a.along);
        return { out: a.out + (b.out - a.out) * share, along: edge };
      });
    return a.along > low && a.along < high ? [a, ...crossings] : crossings;
  });
}
const standing: PlanLayer[] = ['object', 'structure', 'circulation'];
/** Everything a person could bump into, as corners in metres. */
function solids(
  e: Element,
  { elements, runs }: { elements: Element[]; runs: WallRun[] },
): Point[][] {
  const others = elements.filter(
    (o): boolean =>
      o !== e && o.id !== e.id && standing.includes(layerOf(o)) && objectHeight(o) >= 0.1,
  );
  return [...wallBands(runs, elements), ...others.map((o) => footprint(o))];
}
const bands = new WeakMap<WallRun[], Point[][]>();
/** Walls without gaps: a door or window counts as wall. */
export function wallBands(runs: WallRun[], elements: Element[]): Point[][] {
  const known = bands.get(runs);
  if (known) return known;
  const openings = elements.filter((e): boolean => !!e.opening);
  const shapes = [
    ...runs.map((r) => band(r.from, r.to, r.thickness)),
    ...openings.map((e) => {
      const end = worldPoint(e, { x: 0, y: e.width });
      const at = worldPoint(e, { x: 0, y: e.width / 2 });
      return band(e, end, thicknessAt(runs, at));
    }),
  ];
  bands.set(runs, shapes);
  return shapes;
}
function band(from: Point, to: Point, thickness: number): Point[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const x = (-(to.y - from.y) / length) * (thickness / 2);
  const y = ((to.x - from.x) / length) * (thickness / 2);
  return [
    { x: from.x - x, y: from.y - y },
    { x: to.x - x, y: to.y - y },
    { x: to.x + x, y: to.y + y },
    { x: from.x + x, y: from.y + y },
  ];
}
