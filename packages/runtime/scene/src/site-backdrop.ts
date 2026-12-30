import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
} from 'three';
import type { Object3D, Scene } from 'three';
import type { Building, Site } from '@house/project-model';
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
    dome.matrixWorld.setPosition(camera.position);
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

/** Ridge tint per time of day: hazy blue-grey by day, warm at golden hour, dark at dusk. */
export const ridgeColours: Record<Time, number> = {
  golden: 0xa4806e,
  midday: 0x8f9bb0,
  dusk: 0x3d3558,
};
const RIDGE = '__mountain_ridge';
const RIDGE_KEY = 'ridgeKey';
const SEGMENTS = 120;
const MIN_RADIUS = 320;
const MAX_RADIUS = 800;

/** Deterministic skyline height in metres for a bearing in radians. */
export function ridgeHeight(angle: number): number {
  const n =
    Math.sin(angle * 3 + 0.7) * 0.45 +
    Math.sin(angle * 7 + 2.1) * 0.3 +
    Math.sin(angle * 19 + 4.2) * 0.15 +
    Math.sin(angle * 41 + 1.1) * 0.1;
  return 38 + n * 24;
}
function ridgeGeometry(radius: number): BufferGeometry {
  const position: number[] = [];
  const index: number[] = [];
  for (let k = 0; k < SEGMENTS; k += 1) {
    const a = (k / SEGMENTS) * Math.PI * 2;
    const [x, z] = [Math.cos(a) * radius, Math.sin(a) * radius];
    position.push(x, -6, z, x, ridgeHeight(a), z);
    const [b, c] = [k * 2, ((k + 1) % SEGMENTS) * 2];
    index.push(b, c, b + 1, b + 1, c, c + 1);
  }
  return new BufferGeometry()
    .setAttribute('position', new Float32BufferAttribute(position, 3))
    .setIndex(index);
}
function createRidge(building: Building, time: Time): Mesh {
  const { width, depth } = building.plot;
  const radius = Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, Math.hypot(width, depth) * 4));
  const material = new MeshBasicMaterial({ color: ridgeColours[time], side: DoubleSide });
  const mesh = new Mesh(ridgeGeometry(radius), material);
  mesh.name = RIDGE;
  mesh.position.set(width / 2, 0, depth / 2);
  mesh.raycast = (): void => undefined;
  return mesh;
}
function removeRidge(scene: Scene): void {
  const current = scene.getObjectByName(RIDGE);
  if (!current) return;
  scene.remove(current);
  disposeObject(current);
  scene.userData[RIDGE_KEY] = '';
}
/** The sky and the ridge belong together: without a ridge the house stands on the table. */
export function showBackdrop(scene: Scene, shown: boolean): void {
  for (const name of [NAME, RIDGE]) {
    const part = scene.getObjectByName(name);
    if (part) part.visible = shown;
  }
}
/** Distant mountain-ridge backdrop, only when site.terrain.mountains; idempotent per plot and time. */
export function applyMountains(
  scene: Scene,
  site: Site | undefined,
  building: Building | undefined,
): void {
  if (!site?.terrain?.mountains || !building) {
    removeRidge(scene);
    return;
  }
  const key = JSON.stringify([building.plot.width, building.plot.depth, site.timeOfDay]);
  if (scene.getObjectByName(RIDGE) && scene.userData[RIDGE_KEY] === key) return;
  removeRidge(scene);
  scene.userData[RIDGE_KEY] = key;
  scene.add(createRidge(building, site.timeOfDay));
}
