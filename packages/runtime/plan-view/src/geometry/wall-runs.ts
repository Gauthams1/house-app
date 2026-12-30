import type { Element } from '@house/editor-state';
import { explicitWallParts, wallPoint, worldPoint } from '@house/project-model';
import type { WallPart } from '@house/project-model';
import { ownedWallParts } from '@house/scene';
import type { Point } from '@house/scene';
import { sameItems } from './clear-floor';
/** A plan shows the building cut open at this height above the floor, in metres. */
export const CUT_HEIGHT = 1.2;
const EPSILON = 1e-4;
/** One straight piece of wall that meets the floor, by its centre line in metres. */
export interface WallRun {
  from: Point;
  to: Point;
  thickness: number;
  /** Cut through, so drawn solid. Otherwise a low wall or a sill seen from above. */
  solid: boolean;
  /** Height above the floor of what is left below the cut, in metres. */
  top: number;
}
const known = new WeakMap<Element, { parts: Element[]; runs: WallRun[] }>();
/**
 * Uses the same wall ownership and thickness as the 3D model, so both views agree.
 * Returns the same list again while only furniture or the garden changes.
 */
export function wallRuns(elements: Element[]): WallRun[] {
  const parts = elements.filter(
    (e): boolean => e.kind === 'room' || !!e.opening || e.architecture?.type === 'wall',
  );
  const [first] = parts;
  if (!first) return [];
  const last = known.get(first);
  if (last && sameItems(last.parts, parts)) return last.runs;
  const runs = parts.flatMap((e): WallRun[] => {
    if (e.kind === 'room') return roomRuns(e, parts);
    return e.architecture?.type === 'wall' ? explicitRuns(e, parts) : [];
  });
  known.set(first, { parts, runs });
  return runs;
}
function roomRuns(room: Element, elements: Element[]): WallRun[] {
  return cut(ownedWallParts(room, elements)).map((p): WallRun => {
    const [from, to] = [p.start, p.start + p.length].map((at) =>
      wallPoint(room, p.wall, at),
    );
    return run(p, p.thickness ?? room.finishes?.thickness ?? 0.12, [from, to] as Ends);
  });
}
function explicitRuns(wall: Element, elements: Element[]): WallRun[] {
  return cut(explicitWallParts(wall, elements)).map((p): WallRun => {
    const [from, to] = [p.start, p.start + p.length].map((x) =>
      worldPoint(wall, { x, y: 0 }),
    );
    return run(p, wall.depth, [from, to] as Ends);
  });
}
type Ends = [from: Point, to: Point];
function cut(parts: WallPart[]): WallPart[] {
  return parts.filter((p): boolean => p.bottom < CUT_HEIGHT);
}
function run(part: WallPart, thickness: number, [from, to]: Ends): WallRun {
  const top = part.bottom + part.height;
  return { from, to, thickness, solid: top > CUT_HEIGHT, top: Math.min(top, CUT_HEIGHT) };
}
export function runLength({ from, to }: WallRun): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
export function runDirection(run: WallRun): Point {
  const length = runLength(run) || 1;
  return { x: (run.to.x - run.from.x) / length, y: (run.to.y - run.from.y) / length };
}
/** True when the point lies on the centre line, ends included. */
export function onRun(run: WallRun, point: Point): boolean {
  const d = runDirection(run);
  const x = point.x - run.from.x;
  const y = point.y - run.from.y;
  const along = x * d.x + y * d.y;
  return (
    Math.abs(x * d.y - y * d.x) < EPSILON &&
    along > -EPSILON &&
    along < runLength(run) + EPSILON
  );
}
export function parallel(a: WallRun, b: WallRun): boolean {
  const [p, q] = [runDirection(a), runDirection(b)];
  return Math.abs(p.x * q.y - p.y * q.x) < EPSILON;
}
/** Thickness of the wall that holds a door or window placed at this point. */
export function thicknessAt(runs: WallRun[], point: Point): number {
  return runs.find((r): boolean => onRun(r, point))?.thickness ?? 0.12;
}
