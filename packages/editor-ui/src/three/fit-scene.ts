import { viewDistance } from './view-distance';
import { Vector3 } from 'three';
import type { BuildingView } from '../BuildingViewControls';
import { visibleBounds } from './visible-bounds';
import type { SceneContext } from './scene-types';
export function fitScene(ctx: SceneContext, view?: BuildingView): void {
  const bounds = visibleBounds(ctx.model, view);
  const center = bounds.isEmpty()
    ? new Vector3(0, 0, 0)
    : bounds.getCenter(new Vector3());
  const distance = viewDistance(
    bounds,
    direction(view),
    ctx.renderer.domElement.clientWidth /
      Math.max(1, ctx.renderer.domElement.clientHeight),
  );
  ctx.camera.position
    .copy(center)
    .add(direction(view).normalize().multiplyScalar(distance));
  ctx.controls.target.copy(center);
  ctx.controls.maxPolarAngle = Math.PI * 0.49;
  ctx.controls.update();
}

function direction(view?: BuildingView): Vector3 {
  if (view === 'roof' || view === 'site') return new Vector3(0, 1, 0.001);
  if (view === 'section') return new Vector3(1, 0.15, 0.001);
  if (view === 'exterior') return new Vector3(0.75, 0.32, -1);
  return new Vector3(0.65, 0.7, -0.65);
}
