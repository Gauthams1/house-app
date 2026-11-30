import {
  BackSide,
  BufferAttribute,
  Color,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from 'three';
import type { Object3D, Scene } from 'three';
import type { Site } from '@house/project-model';
import { disposeObject } from './dispose';

type Time = Site['timeOfDay'];
export interface SkyGradient {
  horizon: number;
  zenith: number;
}
/** Horizon-to-zenith colours per time of day. */
export const skyGradients: Record<Time, SkyGradient> = {
  golden: { horizon: 0xf2c28a, zenith: 0x6f93c8 },
  midday: { horizon: 0xdcebf6, zenith: 0x3f7fd0 },
  dusk: { horizon: 0xe88a6a, zenith: 0x1d2347 },
};
const NAME = '__sky_dome';
const RADIUS = 600;
const KEY = 'skyTime';

function paint(geometry: SphereGeometry, gradient: SkyGradient): void {
  const position = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color') as BufferAttribute;
  const horizon = new Color(gradient.horizon);
  const zenith = new Color(gradient.zenith);
  const mixed = new Color();
  for (let i = 0; i < position.count; i += 1) {
    const height = Math.max(0, position.getY(i) / RADIUS);
    mixed.copy(horizon).lerp(zenith, height ** 0.55);
    colors.setXYZ(i, mixed.r, mixed.g, mixed.b);
  }
  colors.needsUpdate = true;
}
function createDome(): Mesh {
  const geometry = new SphereGeometry(RADIUS, 24, 16);
  geometry.setAttribute(
    'color',
    new BufferAttribute(new Float32Array(geometry.getAttribute('position').count * 3), 3),
  );
  const material = new MeshBasicMaterial({
    vertexColors: true,
    side: BackSide,
    fog: false,
    depthWrite: false,
    toneMapped: false,
  });
  const dome = new Mesh(geometry, material);
  dome.name = NAME;
  dome.renderOrder = -1000;
  dome.frustumCulled = false;
  dome.raycast = (): void => undefined;
  dome.onBeforeRender = (_renderer, _scene, camera): void => {
    dome.position.copy(camera.position);
  };
  return dome;
}
/** Shows a camera-following gradient sky dome for the time of day; removes it for none. */
export function applySky(scene: Scene, time: Time | undefined): void {
  const current = scene.getObjectByName(NAME);
  if (time) showDome(scene, current as Mesh | undefined, time);
  else if (current) removeDome(scene, current);
}
function removeDome(scene: Scene, dome: Object3D): void {
  scene.remove(dome);
  disposeObject(dome);
}
function showDome(scene: Scene, current: Mesh | undefined, time: Time): void {
  const dome = current ?? createDome();
  if (!dome.parent) scene.add(dome);
  if (dome.userData[KEY] === time) return;
  dome.userData[KEY] = time;
  paint(dome.geometry as SphereGeometry, skyGradients[time]);
}
