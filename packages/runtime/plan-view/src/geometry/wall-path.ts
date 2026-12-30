import type { Point } from '@house/scene';
import { closedPath } from './shadow';
import { onRun, parallel, runDirection } from './wall-runs';
import type { WallRun } from './wall-runs';
/** SVG outline of every solid or low wall, in drawing units. Fill it as one shape. */
export function wallPath(runs: WallRun[], solid: boolean): string {
  return runs
    .filter((r): boolean => r.solid === solid)
    .map((r): string => closedPath(wallOutline(r, runs)))
    .join('');
}
/** The four corners of a wall piece, grown into the walls it meets. */
export function wallOutline(run: WallRun, runs: WallRun[]): Point[] {
  const d = runDirection(run);
  const half = run.thickness / 2;
  const [before, after] = [reach(run, run.from, runs), reach(run, run.to, runs)];
  const corner = (from: Point, along: number, side: number): Point => ({
    x: from.x + d.x * along - d.y * side,
    y: from.y + d.y * along + d.x * side,
  });
  return [
    corner(run.from, -before, -half),
    corner(run.to, after, -half),
    corner(run.to, after, half),
    corner(run.from, -before, half),
  ];
}
/**
 * How far a run grows past its end: up to the far face of the wall it meets. That fills
 * outside corners and never pokes out of the other wall. Door jambs do not grow.
 */
function reach(run: WallRun, end: Point, runs: WallRun[]): number {
  return Math.max(
    0,
    ...runs
      .filter((r): boolean => r !== run && onRun(r, end) && !parallel(r, run))
      .map((r): number => r.thickness / 2),
  );
}
