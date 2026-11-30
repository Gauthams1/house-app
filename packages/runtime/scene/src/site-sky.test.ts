import { Group, Mesh, PointLight, Scene } from 'three';
import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import { applySiteEnvironment } from './site-environment';
import { DUSK_LIGHT_LIMIT, applyDuskLights } from './site-environment';
import { skyGradients } from './site-backdrop';

const site = (timeOfDay: 'golden' | 'midday' | 'dusk') =>
  ({ ground: 'desert', timeOfDay, haze: 0 }) as const;
const dome = (scene: Scene): Mesh | undefined =>
  scene.getObjectByName('__sky_dome') as Mesh | undefined;
function mustDome(scene: Scene): Mesh {
  const found = dome(scene);
  if (!found) throw new Error('sky dome missing');
  return found;
}
const count = (scene: Scene, name: string): number =>
  scene.children.filter((c) => c.name === name).length;
function extremes(mesh: Mesh): { low: number; high: number } {
  const p = mesh.geometry.getAttribute('position');
  let low = 0;
  let high = 0;
  for (let i = 0; i < p.count; i += 1) {
    if (p.getY(i) < p.getY(low)) low = i;
    if (p.getY(i) > p.getY(high)) high = i;
  }
  return { low, high };
}
function colourAt(mesh: Mesh, i: number): number[] {
  const c = mesh.geometry.getAttribute('color');
  return [c.getX(i), c.getY(i), c.getZ(i)];
}
function zenith(mesh: Mesh): number[] {
  return colourAt(mesh, extremes(mesh).high);
}

it('paints a horizon-to-zenith gradient', (): void => {
  const scene = new Scene();
  applySiteEnvironment({ scene, model: new Group() }, site('midday'));
  const mesh = mustDome(scene);
  const { low, high } = extremes(mesh);
  expect(colourAt(mesh, low)).not.toEqual(colourAt(mesh, high));
});
it('repaints the same dome per time of day', (): void => {
  const scene = new Scene();
  const ctx = { scene, model: new Group() };
  applySiteEnvironment(ctx, site('midday'));
  const first = mustDome(scene);
  const midday = zenith(first);
  applySiteEnvironment(ctx, site('dusk'));
  expect(dome(scene)).toBe(first);
  expect(count(scene, '__sky_dome')).toBe(1);
  expect(zenith(first)).not.toEqual(midday);
  expect(Object.keys(skyGradients)).toEqual(['golden', 'midday', 'dusk']);
});
it('removes and disposes the dome for legacy projects', (): void => {
  const scene = new Scene();
  const ctx = { scene, model: new Group() };
  applySiteEnvironment(ctx, site('golden'));
  const disposed = { value: false };
  dome(scene)?.geometry.addEventListener('dispose', (): void => {
    disposed.value = true;
  });
  applySiteEnvironment(ctx, undefined);
  expect(dome(scene)).toBeUndefined();
  expect(disposed.value).toBe(true);
});
it('adds bounded warm lights only at dusk', (): void => {
  const scene = new Scene();
  const building = defaultBuilding();
  applyDuskLights(scene, site('midday'), building);
  expect(scene.getObjectByName('__dusk_lights')).toBeUndefined();
  applyDuskLights(scene, site('dusk'), building);
  const lights = scene.getObjectByName('__dusk_lights')?.children ?? [];
  expect(lights.every((c) => c instanceof PointLight)).toBe(true);
  expect(lights.length).toBeLessThanOrEqual(DUSK_LIGHT_LIMIT);
  expect(lights.length).toBeGreaterThan(0);
});
it('keeps dusk lights idempotent and removes them after dusk', (): void => {
  const scene = new Scene();
  const building = defaultBuilding();
  applyDuskLights(scene, site('dusk'), building);
  const group = scene.getObjectByName('__dusk_lights');
  applyDuskLights(scene, site('dusk'), building);
  expect(scene.getObjectByName('__dusk_lights')).toBe(group);
  applyDuskLights(scene, site('golden'), building);
  expect(scene.getObjectByName('__dusk_lights')).toBeUndefined();
});
it('moves dusk lights when the footprint changes', (): void => {
  const scene = new Scene();
  const building = defaultBuilding();
  applyDuskLights(scene, site('dusk'), building);
  const first = scene.getObjectByName('__dusk_lights');
  const moved = { ...building, footprint: { ...building.footprint, x: 6 } };
  applyDuskLights(scene, site('dusk'), moved);
  expect(scene.getObjectByName('__dusk_lights')).not.toBe(first);
  expect(count(scene, '__dusk_lights')).toBe(1);
});
