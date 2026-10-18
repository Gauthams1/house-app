import { Vector3 } from 'three';
import type { Box3 } from 'three';
export function viewDistance(bounds: Box3, direction: Vector3, aspect: number): number {
  if (bounds.isEmpty()) return 6;
  const back = direction.clone().normalize();
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right).normalize();
  const center = bounds.getCenter(new Vector3());
  const points = corners(bounds).map((p) => p.sub(center));
  return (
    Math.max(6, ...points.map((p) => pointDistance(p, { back, right, up }, aspect))) *
    1.08
  );
}
function corners(b: Box3): Vector3[] {
  return [b.min.x, b.max.x].flatMap((x) =>
    [b.min.y, b.max.y].flatMap((y) => [
      new Vector3(x, y, b.min.z),
      new Vector3(x, y, b.max.z),
    ]),
  );
}
function pointDistance(
  point: Vector3,
  axes: { back: Vector3; right: Vector3; up: Vector3 },
  aspect: number,
): number {
  const tangent = Math.tan(Math.PI / 8);
  return (
    Math.max(
      Math.abs(point.dot(axes.up)) / tangent,
      Math.abs(point.dot(axes.right)) / (tangent * Math.max(0.1, aspect)),
    ) + point.dot(axes.back)
  );
}
