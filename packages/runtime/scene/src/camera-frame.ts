import { Box3, Vector3 } from 'three';
/** A picture in CSS pixels, and how wide the camera opens over its height. */
export interface Lens {
  width: number;
  height: number;
  /** Tangent of half the vertical angle of view. */
  open: number;
}
export interface Frame {
  position: Vector3;
  target: Vector3;
  /** How far the canvas moves in the picture so that the subject sits where it should. */
  shift: { x: number; y: number };
}
interface Axes {
  right: Vector3;
  up: Vector3;
  back: Vector3;
}
interface Extent {
  left: number;
  right: number;
  bottom: number;
  top: number;
}
const NEAREST = 6;
/** A house stands a little low: 0 is in the middle, 1 on the lower edge of the picture. */
const LOW = 0.35;
export function openingOf(fov: number): number {
  return Math.tan((fov * Math.PI) / 360);
}
/**
 * Stands the camera so that every point is in the picture with a small margin.
 * The camera looks at the middle of the subject; the shift only moves the picture, so
 * turning around the subject later does not swing it out of view.
 */
export function framePoints(
  points: Vector3[],
  direction: Vector3,
  lens: Lens,
  foot = false,
): Frame {
  const target = middle(points);
  const axes = cameraAxes(direction);
  const seen = points.map((p) => {
    const from = p.clone().sub(target);
    return new Vector3(from.dot(axes.right), from.dot(axes.up), from.dot(axes.back));
  });
  const distance = fitDistance(seen, lens);
  const extent = extentAt(seen, distance);
  const scale = lens.height / (2 * lens.open);
  return {
    target,
    position: target.clone().addScaledVector(axes.back, distance),
    shift: {
      x: ((extent.left + extent.right) / 2) * scale,
      y: -((extent.bottom + extent.top) / 2) * scale - (foot ? sunk(extent, lens) : 0),
    },
  };
}
/** How far below the middle of the picture a subject stands, in pixels. */
function sunk(extent: Extent, lens: Lens): number {
  const size = ((extent.top - extent.bottom) * lens.height) / (2 * lens.open);
  return LOW * Math.max(0, (lens.height - size) / 2 - marginOf(lens));
}
export function marginOf({ width, height }: Lens): number {
  return Math.min(28, Math.max(12, Math.min(width, height) * 0.035));
}
function middle(points: Vector3[]): Vector3 {
  const bounds = new Box3().setFromPoints(points);
  return bounds.isEmpty() ? new Vector3() : bounds.getCenter(new Vector3());
}
function cameraAxes(direction: Vector3): Axes {
  const back = direction.clone().normalize();
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  return { back, right, up: back.clone().cross(right).normalize() };
}
/** Halves the range until the subject just fits: a nearer camera always shows less. */
function fitDistance(seen: Vector3[], lens: Lens): number {
  const front = Math.max(0, ...seen.map((p) => p.z));
  const margin = marginOf(lens) * 2;
  const high = (2 * lens.open * (lens.height - margin)) / lens.height;
  const wide = (2 * lens.open * (lens.width - margin)) / lens.height;
  let [near, far] = [front + 0.1, front + 4000];
  for (let step = 0; step < 40; step += 1) {
    const distance = (near + far) / 2;
    const e = extentAt(seen, distance);
    if (e.right - e.left > wide || e.top - e.bottom > high) near = distance;
    else far = distance;
  }
  return Math.max(NEAREST, far);
}
function extentAt(seen: Vector3[], distance: number): Extent {
  const e = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity };
  for (const p of seen) {
    const depth = distance - p.z;
    e.left = Math.min(e.left, p.x / depth);
    e.right = Math.max(e.right, p.x / depth);
    e.bottom = Math.min(e.bottom, p.y / depth);
    e.top = Math.max(e.top, p.y / depth);
  }
  return seen.length > 0 ? e : { left: 0, right: 0, bottom: 0, top: 0 };
}
