import { DirectionalLight, Vector3 } from 'three';
import type { Scene } from 'three';
import type { SpatialViewState } from './scene-types';
export function targetDaylight(scene: Scene, state: SpatialViewState): void {
  const sun = scene.getObjectByName('residential-sun');
  if (!(sun instanceof DirectionalLight)) return;
  const width = state.building?.plot.width ?? 20,
    depth = state.building?.plot.depth ?? 20;
  const span = Math.max(width, depth) * 0.7 + 4;
  sun.target.position.set(width / 2, 0, depth / 2);
  sun.position.copy(sun.target.position).add(new Vector3(-18, 28, -14));
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.updateMatrixWorld();
}
