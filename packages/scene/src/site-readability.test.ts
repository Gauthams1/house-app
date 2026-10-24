import { expect, it, afterEach, vi } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, Raycaster, Vector3, Box3 } from 'three';
import { defaultBuilding } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { inclinedGeometry } from './meshes/inclined-geometry';
import { architectureMesh } from './meshes/architecture-mesh';
import { updateSiteGround } from './meshes/site-ground';
import { clearSurfaceTextures } from './surfaces/surface-textures';
import { disposeObject } from './dispose';
afterEach(clearSurfaceTextures);
const base: SpatialViewState = {
  elements: [],
  selected: '',
  revision: 0,
  readOnly: false,
  mode: 'move',
  dark: false,
  textureRepeat: 1,
  buildingView: 'site',
  building: defaultBuilding(),
};
const gate: Element = {
  id: 'gate',
  name: 'Gate',
  kind: 'component',
  x: 0,
  y: 0,
  width: 3.4,
  depth: 0.12,
  height: 1.5,
  rotation: 0,
  material: 'metal',
  architecture: { type: 'gate', offset: 0, anchor: 'site' },
};
it('makes ascending and descending ramp tops meet both endpoint elevations with thickness', () => {
  for (const rise of [-3.3, 3.3]) {
    const geometry = inclinedGeometry(3.4, 26.4, rise);
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i += 1) {
      const relative = p.getY(i) - (rise * p.getZ(i)) / 26.4;
      expect(relative).toBeGreaterThanOrEqual(-0.18001);
      expect(relative).toBeLessThanOrEqual(0.00001);
    }
    expect(geometry.getAttribute('uv').count).toBe(p.count);
    geometry.dispose();
  }
});
it('renders bounded gate slats with real gaps rather than a solid blocking box', () => {
  const group = architectureMesh(gate, false);
  group.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(group);
  expect(bounds.max.x - bounds.min.x).toBeCloseTo(gate.width);
  expect(bounds.max.y).toBeCloseTo(1.5);
  const ray = new Raycaster(new Vector3(0.1, 0.75, -1), new Vector3(0, 0, 1));
  expect(ray.intersectObject(group, true)).toHaveLength(0);
  expect(group.children.length).toBeGreaterThan(4);
  disposeObject(group);
});
it('keeps a subtle non-pickable plot surface, reuses it and hides it in interiors', () => {
  const model = new Group();
  const state = base;
  updateSiteGround(model, state);
  const ground = model.children[0] as Group,
    disposed = vi.spyOn((ground.children[0] as Mesh).geometry, 'dispose');
  checkGround(ground);
  updateSiteGround(model, { ...state, buildingView: 'interior' });
  expect(model.children[0]).toBe(ground);
  expect(ground.visible).toBe(false);
  updateSiteGround(model, { ...state, building: undefined });
  expect(disposed).toHaveBeenCalledOnce();
});

function checkGround(ground: Group): void {
  const material = (ground.getObjectByName('grade-skin') as Mesh)
    .material as MeshStandardMaterial;
  expect(material.opacity).toBe(0.24);
  expect(material.depthWrite).toBe(false);
  expect(
    new Raycaster(new Vector3(1, 2, 1), new Vector3(0, -1, 0)).intersectObject(ground),
  ).toHaveLength(0);
}
it('cuts the descending ramp corridor out of the translucent ground', async () => {
  const { siteGroundGeometry } = await import('./meshes/site-ground-geometry');
  const state = {
    ...base,
    elements: [
      {
        ...gate,
        kind: 'ramp',
        x: 3,
        y: 1,
        width: 3.4,
        depth: 10,
        circulation: { from: 'G', to: 'B1', landing: 1 },
      },
    ],
  } as SpatialViewState;
  const mesh = new Mesh(siteGroundGeometry(state), new MeshStandardMaterial({ side: 2 }));
  mesh.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(4, 1, 5), new Vector3(0, -1, 0));
  expect(ray.intersectObject(mesh)).toHaveLength(0);
  ray.set(new Vector3(1, 1, 5), new Vector3(0, -1, 0));
  expect(ray.intersectObject(mesh).length).toBeGreaterThan(0);
  disposeObject(mesh);
});
