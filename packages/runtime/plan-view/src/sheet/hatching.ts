import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
import { hatches } from '../shapes/FloorPatterns';
import type { FloorFinish } from '../shapes/floor-finish';
import { mm, onPaper, pathSteps } from './placement';
import type { Placement } from './placement';
type Line = [from: Point, to: Point];
/** Joints nearer to each other than this would print as a grey patch, in millimetres. */
const CLOSEST = 1.4;
/** Smallest scales that show a finish: 1:125 in rooms, where names stand, 1:200 outside. */
const LEAST = { room: 1000 / 125, garden: 1000 / 200 };
/** Distance between the nearest joints of a finish, in metres. */
const spacing: Record<FloorFinish, number> = {
  timber: 0.18,
  tile: 0.6,
  stone: 0.45,
  paving: 0.2,
  gravel: 0.16,
  grass: 0.16,
  concrete: Infinity,
  glass: Infinity,
  plain: Infinity,
};
export interface Floor {
  finish: FloorFinish;
  use: keyof typeof LEAST;
  /** Where its first corner lies. */
  place: Placement;
  /** Size in drawing units. */
  width: number;
  depth: number;
}
/** Everything that lies on the floors, by its corners in millimetres. */
export interface Cover {
  corners: Point[];
  low: Point;
  high: Point;
}
export function cover(corners: Point[]): Cover {
  const [xs, ys] = [corners.map((p) => p.x), corners.map((p) => p.y)];
  return {
    corners,
    low: { x: Math.min(...xs), y: Math.min(...ys) },
    high: { x: Math.max(...xs), y: Math.max(...ys) },
  };
}
/**
 * The joints of one floor as plain lines, without the parts under furniture, stairs and
 * names. A pattern would be shorter, but many drawing programs drop patterns.
 */
export function hatching(floor: Floor, covers: Cover[]): string {
  const { scale } = floor.place;
  if (scale < LEAST[floor.use] || spacing[floor.finish] * scale < CLOSEST) return '';
  const at = (p: Point): Point =>
    onPaper(floor.place, { x: p.x / UNITS, y: p.y / UNITS });
  const written = ({ x, y }: Point): string => `${mm(x)} ${mm(y)}`;
  return joints(floor)
    .flatMap(([a, b]): Line[] => uncovered([at(a), at(b)], covers))
    .map(([a, b]): string => `M${written(a)}L${written(b)}`)
    .join('');
}
/** Repeats the lines of one tile over the floor. Lines that go on become one. */
function joints({ finish, width, depth }: Floor): Line[] {
  const { width: w, height: h, lines } = hatches[finish];
  const [right, down] = [w * UNITS, h * UNITS];
  return tileLines(lines).flatMap(([a, b]): Line[] => {
    const across = b.x - a.x >= right - 1e-6;
    const along = b.y - a.y >= down - 1e-6;
    const columns = steps(across ? right : width, right);
    const rows = steps(along ? down : depth, down);
    const end = { x: across ? width : b.x, y: along ? depth : b.y };
    return grid(columns, rows).flatMap((s) =>
      clipped([shifted(a, s), shifted(end, s)], { x: width, y: depth }),
    );
  });
}
const grid = (columns: number[], rows: number[]): Point[] =>
  columns.flatMap((x) => rows.map((y): Point => ({ x, y })));
/** Where tiles start along a length. */
const steps = (length: number, tile: number): number[] =>
  Array.from({ length: Math.ceil(length / tile - 1e-6) }, (_, i) => i * tile);
const shifted = (p: Point, by: Point): Point => ({ x: p.x + by.x, y: p.y + by.y });
function tileLines(d: string): Line[] {
  let at: Point = { x: 0, y: 0 };
  return pathSteps(d).flatMap(({ command, points }): Line[] => {
    const from = at;
    at = points[0] ?? at;
    return command === 'L' ? [[from, at]] : [];
  });
}
/** Joints end at the edge of the floor; a tuft or pebble is there as a whole or not. */
function clipped([a, b]: Line, size: Point): Line[] {
  const straight = a.x === b.x || a.y === b.y;
  const inside = b.x <= size.x && b.y <= size.y && b.y >= 0;
  if (!straight) return inside ? [[a, b]] : [];
  const end = { x: Math.min(b.x, size.x), y: Math.min(b.y, size.y) };
  return a.x < size.x && a.y < size.y ? [[a, end]] : [];
}
/** What can be seen of a line that runs under the covers. */
function uncovered([a, b]: Line, covers: Cover[]): Line[] {
  const at = (t: number): Point => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const near = covers.filter(
    ({ low, high }): boolean =>
      Math.max(a.x, b.x) > low.x &&
      Math.min(a.x, b.x) < high.x &&
      Math.max(a.y, b.y) > low.y &&
      Math.min(a.y, b.y) < high.y,
  );
  const cuts = near.flatMap(({ corners }) => crossings([a, b], corners));
  const ends = [0, ...cuts, 1].sort((s, t): number => s - t);
  return ends.slice(1).flatMap((end, i): Line[] => {
    const start = ends[i] ?? end;
    const middle = at((start + end) / 2);
    const hidden = near.some((c): boolean => holds(c.corners, middle));
    return end - start < 1e-6 || hidden ? [] : [[at(start), at(end)]];
  });
}
/** Where a line crosses the edges of a shape, as shares of its length. */
function crossings([a, b]: Line, corners: Point[]): number[] {
  const d = { x: b.x - a.x, y: b.y - a.y };
  return corners.flatMap((p, i): number[] => {
    const q = corners[(i + 1) % corners.length] ?? p;
    const e = { x: q.x - p.x, y: q.y - p.y };
    const turn = d.x * e.y - d.y * e.x;
    if (Math.abs(turn) < 1e-9) return [];
    const t = ((p.x - a.x) * e.y - (p.y - a.y) * e.x) / turn;
    const s = ((p.x - a.x) * d.y - (p.y - a.y) * d.x) / turn;
    return t > 0 && t < 1 && s >= 0 && s <= 1 ? [t] : [];
  });
}
/** True when a point lies in a shape of any form. */
function holds(corners: Point[], { x, y }: Point): boolean {
  return corners.reduce((inside, p, i): boolean => {
    const q = corners.at(i - 1) ?? p;
    const crosses = p.y > y !== q.y > y;
    return crosses && x < ((q.x - p.x) * (y - p.y)) / (q.y - p.y) + p.x
      ? !inside
      : inside;
  }, false);
}
