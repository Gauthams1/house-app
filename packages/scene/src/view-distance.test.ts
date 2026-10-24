import { it, expect } from 'vitest';
import { Box3, Vector3, PerspectiveCamera } from 'three';
import { viewDistance } from './view-distance';
const bounds = new Box3(new Vector3(0, -3.3, 0), new Vector3(28, 6.8, 36.13));
it.each([
  new Vector3(0, 1, 0.001),
  new Vector3(1, 0.15, 0.001),
  new Vector3(0.65, 0.7, -0.65),
])('frames all model corners for an architectural view', (direction) => {
  const camera = new PerspectiveCamera(45, 1152 / 307, 0.05, 1000);
  const center = bounds.getCenter(new Vector3());
  camera.position.copy(center).add(
    direction
      .clone()
      .normalize()
      .multiplyScalar(viewDistance(bounds, direction, camera.aspect)),
  );
  camera.lookAt(center);
  camera.updateMatrixWorld();
  for (const point of corners()) {
    const projected = point.project(camera);
    expect(Math.abs(projected.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(projected.y)).toBeLessThanOrEqual(1);
  }
});
function corners(): Vector3[] {
  return [bounds.min.x, bounds.max.x].flatMap((x) =>
    [bounds.min.y, bounds.max.y].flatMap((y) => [
      new Vector3(x, y, bounds.min.z),
      new Vector3(x, y, bounds.max.z),
    ]),
  );
}

it('keeps an empty project camera finite', () => {
  expect(viewDistance(new Box3(), new Vector3(1, 1, 1), 1)).toBe(6);
});
