import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
/** Metres across the screen for a metre along either wall direction: the cosine of 30°. */
const ACROSS = Math.cos(Math.PI / 6);
/** The garden lies a step below the ground floor, in metres. */
export const GROUND = -0.15;
/** A point in metres, seen from the south-west and above. North lies up and to the left. */
export function project({ x, y }: Point, z: number): Point {
  return { x: (x + y) * ACROSS, y: (y - x) / 2 - z };
}
/** Closed outline of a face through corners at their own heights. */
export function facePath(corners: [Point, number][]): string {
  const at = corners.map(([p, z]): string => {
    const { x, y } = project(p, z);
    return `${round(x)} ${round(y)}`;
  });
  return `M${at.join('L')}z`;
}
/** Lays a drawing in plan units flat at a height, so the model reuses what the plan draws. */
export function flatAt(z: number): string {
  const [a, b] = [ACROSS / UNITS, 0.5 / UNITS].map((n): string => n.toFixed(6)) as [
    string,
    string,
  ];
  return `matrix(${a} -${b} ${a} ${b} 0 ${round(-z)})`;
}
export const round = (metres: number): string => String(Math.round(metres * 1000) / 1000);
