import { expect, it } from 'vitest';
import {
  Box3,
  Group,
  Mesh,
  MeshBasicMaterial,
  Raycaster,
  Vector3,
  DoubleSide,
} from 'three';
import { villaState } from './meshes/large-building-fixture';
import { architectureMesh } from './meshes/architecture-mesh';
import { updateSiteGround } from './meshes/site-ground';
import { pitGeometry } from './meshes/site-ground-geometry';
import type { SpatialViewState } from './scene-types';
function ground(state: SpatialViewState): Group {
  const model = new Group();
  updateSiteGround(model, state);
  model.updateMatrixWorld(true);
  return model;
}
it('lines the ramp to the basement with walls down to the drive', () => {
  const state = villaState('exterior');
  const geometry = pitGeometry(state);
  if (!geometry) throw new Error('No pit');
  geometry.computeBoundingBox();
  expect(geometry.boundingBox?.max.y).toBe(0);
  expect(geometry.boundingBox?.min.y).toBeCloseTo(-3.3);
  const flat = { ...state, elements: state.elements.filter((e) => e.kind !== 'ramp') };
  expect(pitGeometry(flat)).toBeUndefined();
});
it('has a wall on both sides of the ramp and none across it', () => {
  const state = villaState('exterior');
  const ramp = state.elements.find((e) => e.kind === 'ramp');
  const geometry = pitGeometry(state);
  if (!ramp || !geometry) throw new Error('No ramp');
  const walls = new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide }));
  const middle = new Vector3(ramp.x + ramp.width / 2, -0.5, ramp.y + ramp.depth / 2);
  const reach = (x: number, z: number): number =>
    new Raycaster(middle, new Vector3(x, 0, z)).intersectObject(walls)[0]?.distance ??
    Infinity;
  expect(reach(-1, 0)).toBeCloseTo(ramp.width / 2 + 0.02);
  expect(reach(1, 0)).toBeCloseTo(ramp.width / 2 + 0.02);
  expect(reach(0, 1)).toBeGreaterThan(ramp.depth / 2);
});
it('hides what lies in the earth without a colour of its own', () => {
  const model = ground(villaState('exterior'));
  const earth = model.getObjectByName('earth') as Mesh;
  expect((earth.material as MeshBasicMaterial).colorWrite).toBe(false);
  // Four sides, neither a lid nor a floor: from above you look into the pit.
  expect(earth.geometry.index?.count).toBe(24);
  expect(
    new Raycaster(new Vector3(14, 5, 18), new Vector3(0, -1, 0)).intersectObject(
      earth,
      true,
    ),
  ).toEqual([]);
});
it('stands garden walls on the plot, which lies below the ground floor', () => {
  const state = villaState('exterior');
  const wall = state.elements.find((e) => e.architecture?.type === 'boundary');
  if (!wall) throw new Error('No garden wall');
  const { min, max } = new Box3().setFromObject(architectureMesh(wall));
  const plot = ground(state).getObjectByName('grade-base') as Mesh;
  expect(min.y).toBeLessThan(new Box3().setFromObject(plot).max.y);
  expect(max.y).toBeCloseTo(wall.height ?? 0);
});
it('shows the plot in Exterior and Site only, without building it again', () => {
  const state = villaState('exterior');
  const model = ground(state);
  const site = model.getObjectByName('__site_ground');
  updateSiteGround(model, { ...state, buildingView: 'stacked' });
  expect(model.getObjectByName('__site_ground')).toBe(site);
  expect(site?.visible).toBe(false);
  updateSiteGround(model, { ...state, buildingView: 'site' });
  expect(site?.visible).toBe(true);
});
