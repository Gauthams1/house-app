import { Group, Mesh, MeshStandardMaterial, Raycaster, Scene, Vector3 } from 'three';
import { afterEach, expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { Building, Site } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import {
  TERRAIN_RELIEF,
  groundGeometry as siteGroundGeometry,
  terrainHeight,
} from './meshes/site-terrain-geometry';
import { updateSiteGround } from './meshes/site-ground';
import { clearSurfaceTextures } from './surfaces/surface-textures';
import { disposeObject } from './dispose';
import { applyMountains, ridgeHeight } from './site-backdrop';

afterEach(clearSurfaceTextures);
const site = (terrain?: Site['terrain']): Site => ({
  ground: 'desert',
  timeOfDay: 'midday',
  haze: 0,
  ...(terrain ? { terrain } : {}),
});
const stateFor = (building: Building, elements: Element[] = []): SpatialViewState => ({
  elements,
  building,
  buildingView: 'site',
  selected: '',
  revision: 0,
  readOnly: false,
  mode: 'move',
  dark: false,
  textureRepeat: 1,
});
const rolling = (): Building => ({
  ...defaultBuilding(),
  site: site({ undulation: 1, mountains: false }),
});
function heights(state: SpatialViewState): number[] {
  const p = siteGroundGeometry(state).getAttribute('position');
  return Array.from({ length: p.count }, (_, i) => p.getY(i));
}

it('keeps the ground height exactly zero near the footprint and bounded elsewhere', (): void => {
  const zones = [{ x0: 2, y0: 2, x1: 18, y1: 14 }];
  expect(terrainHeight(1, zones, 10, 8)).toBe(0);
  expect(terrainHeight(1, zones, 2.5, 14.5)).toBe(0);
  expect(terrainHeight(0, zones, 40, 40)).toBe(0);
});
it('keeps ground height bounded, varied and deterministic away from the footprint', (): void => {
  const zones = [{ x0: 2, y0: 2, x1: 18, y1: 14 }];
  const far = Array.from({ length: 60 }, (_, i) => terrainHeight(1, zones, 22 + i, 30));
  expect(far.some((h) => Math.abs(h) > 0.02)).toBe(true);
  expect(far.every((h) => Math.abs(h) <= TERRAIN_RELIEF)).toBe(true);
  expect(terrainHeight(1, zones, 31, 17)).toBe(terrainHeight(1, zones, 31, 17));
});
it('keeps legacy and zero-undulation ground as the original flat shape', (): void => {
  const flat = heights(stateFor(defaultBuilding()));
  expect(flat.every((y) => Math.abs(y) < 1e-9)).toBe(true);
  const zero = { ...defaultBuilding(), site: site({ undulation: 0, mountains: true }) };
  expect(heights(stateFor(zero)).every((y) => Math.abs(y) < 1e-9)).toBe(true);
});
it('uses a finer grid than the flat shape when undulation is set', (): void => {
  const flat = heights(stateFor(defaultBuilding()));
  const grid = siteGroundGeometry(stateFor(rolling()));
  expect(grid.getAttribute('position').count).toBeGreaterThan(flat.length);
});
function padAndLift(p: {
  count: number;
  getX: (i: number) => number;
  getY: (i: number) => number;
  getZ: (i: number) => number;
}): { padMax: number; lifted: number } {
  let padMax = 0;
  let lifted = 0;
  for (let i = 0; i < p.count; i += 1) {
    const onPad = p.getX(i) >= 2 && p.getX(i) <= 18 && p.getZ(i) >= 2 && p.getZ(i) <= 14;
    if (onPad) padMax = Math.max(padMax, Math.abs(p.getY(i)));
    if (Math.abs(p.getY(i)) > 0.02) lifted += 1;
  }
  return { padMax, lifted };
}
it('undulates away from the footprint while the building pad stays flat', (): void => {
  const geometry = siteGroundGeometry(stateFor(rolling()));
  const p = geometry.getAttribute('position');
  const { padMax, lifted } = padAndLift(p);
  expect(padMax).toBe(0);
  expect(lifted).toBeGreaterThan(10);
  expect(geometry.getAttribute('uv').count).toBe(p.count);
});
it('cuts the ramp corridor out of the undulating ground', (): void => {
  const ramp = {
    id: 'r',
    kind: 'ramp',
    rotation: 0,
    x: 3,
    y: 1,
    width: 3.4,
    depth: 10,
    circulation: { from: 'G', to: 'B1', landing: 1 },
  } as unknown as Element;
  const mesh = new Mesh(
    siteGroundGeometry(stateFor(rolling(), [ramp])),
    new MeshStandardMaterial({ side: 2 }),
  );
  mesh.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(4, 1, 5), new Vector3(0, -1, 0));
  expect(ray.intersectObject(mesh)).toHaveLength(0);
  ray.set(new Vector3(21, 1, 5), new Vector3(0, -1, 0));
  expect(ray.intersectObject(mesh).length).toBeGreaterThan(0);
  disposeObject(mesh);
});
it('rebuilds and disposes the ground when terrain settings change', (): void => {
  const model = new Group();
  updateSiteGround(model, stateFor(defaultBuilding()));
  const first = model.children[0];
  updateSiteGround(model, stateFor(rolling()));
  expect(model.children).toHaveLength(1);
  expect(model.children[0]).not.toBe(first);
  disposeObject(model);
});
it('adds one mountain ridge only when enabled, idempotently, and disposes it', (): void => {
  const scene = new Scene();
  const building = defaultBuilding();
  applyMountains(scene, site({ undulation: 0, mountains: false }), building);
  expect(scene.getObjectByName('__mountain_ridge')).toBeUndefined();
  const on = site({ undulation: 0, mountains: true });
  applyMountains(scene, on, building);
  const ridge = scene.getObjectByName('__mountain_ridge') as Mesh;
  applyMountains(scene, on, building);
  expect(scene.getObjectByName('__mountain_ridge')).toBe(ridge);
  expect(scene.children.filter((c) => c.name === '__mountain_ridge')).toHaveLength(1);
});
it('removes and disposes the ridge when mountains are switched off', (): void => {
  const scene = new Scene();
  const building = defaultBuilding();
  applyMountains(scene, site({ undulation: 0, mountains: true }), building);
  const ridge = scene.getObjectByName('__mountain_ridge') as Mesh;
  const dispose = { done: false };
  ridge.geometry.addEventListener('dispose', (): void => {
    dispose.done = true;
  });
  applyMountains(scene, site(), building);
  expect(scene.getObjectByName('__mountain_ridge')).toBeUndefined();
  expect(dispose.done).toBe(true);
});
it('keeps legacy projects free of a ridge and makes a varied, bounded skyline', (): void => {
  const scene = new Scene();
  applyMountains(scene, undefined, defaultBuilding());
  expect(scene.children).toHaveLength(0);
  const skyline = Array.from({ length: 90 }, (_, i) => ridgeHeight(i * 0.07));
  expect(Math.max(...skyline) - Math.min(...skyline)).toBeGreaterThan(10);
  expect(skyline.every((h) => h > 5 && h < 90)).toBe(true);
});
