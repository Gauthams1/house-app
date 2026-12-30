import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
import { onRun, parallel, runDirection } from './wall-runs';
import type { WallRun } from './wall-runs';
/** SVG outline of every solid or low wall, in drawing units. Fill it as one shape. */
export function wallPath(runs: WallRun[], solid: boolean): string {
  return runs
    .filter((r): boolean => r.solid === solid)
    .map((r): string => outline(r, reach(r, r.from, runs), reach(r, r.to, runs)))
    .join('');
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
function outline(run: WallRun, before: number, after: number): string {
  const d = runDirection(run);
  const half = run.thickness / 2;
  const corner = (from: Point, along: number, side: number): string =>
    `${units(from.x + d.x * along - d.y * side)} ${units(from.y + d.y * along + d.x * side)}`;
  return `M${corner(run.from, -before, -half)}L${corner(run.to, after, -half)}L${corner(run.to, after, half)}L${corner(run.from, -before, half)}z`;
}
function units(metres: number): string {
  return String(Math.round(metres * UNITS * 100) / 100);
}
