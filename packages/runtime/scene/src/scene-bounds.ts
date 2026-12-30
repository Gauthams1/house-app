import { Box3, Sphere } from 'three';
import type { Group, Object3D } from 'three';
import type { SceneContext } from './scene-types';
import { aimDaylight } from './render-lighting';
import { modelVersion } from './redraw';
type Host = Pick<SceneContext, 'camera' | 'model' | 'renderer' | 'scene'>;
const spheres = new WeakMap<Group, { version: number; sphere: Sphere }>();
/** Brings places and shadows up to date, only after something changed. */
export function refreshPlaces({ renderer, scene, model }: Host): void {
  if (model.userData['shaded'] === true) return;
  model.userData['shaded'] = true;
  aimDaylight(scene, boundsOf(model, scene));
  scene.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
}
/**
 * Lets the camera see from just before the model to well behind it. A near end close to
 * the model keeps surfaces apart that lie millimetres from each other; with a far away
 * one they would flicker. The far end costs next to nothing, so sky and ridge fit in.
 */
export function clipDepth({ camera, scene, model }: Host): void {
  const { center, radius } = boundsOf(model, scene);
  const distance = camera.position.distanceTo(center);
  camera.near = Math.max(0.05, (distance - radius) * 0.9);
  camera.far = distance + radius + 1700;
  camera.updateProjectionMatrix();
}
/** False for what the view leaves out. A lamp stays in the scene then, but dark. */
export function inPicture({ visible, userData }: Object3D): boolean {
  return visible && userData['inView'] !== false;
}
/** The ball around everything in view. */
function boundsOf(model: Group, scene: SceneContext['scene']): Sphere {
  const version = modelVersion(model);
  const known = spheres.get(model);
  if (known?.version === version) return known.sphere;
  scene.updateMatrixWorld();
  const box = new Box3();
  for (const group of model.children) if (inPicture(group)) box.expandByObject(group);
  const sphere = box.isEmpty() ? new Sphere() : box.getBoundingSphere(new Sphere());
  spheres.set(model, { version, sphere });
  return sphere;
}
