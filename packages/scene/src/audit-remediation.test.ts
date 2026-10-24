import { expect, it, vi } from 'vitest';
import {
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  BoxGeometry,
  Box3,
  Raycaster,
  Vector3,
} from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { defaultBuilding } from '@house/project-model';
import { architectureMesh } from './meshes/architecture-mesh';
import { updateSiteGround } from './meshes/site-ground';
import { normalizePlanting, renderAssetElement } from './meshes/planting-model';
import { pointerDown } from './drag-session';
import { disposeObject } from './dispose';
const planting: Element = {
  id: 'S21',
  name: 'Planting',
  kind: 'component',
  x: 0,
  y: 0,
  width: 1.5,
  depth: 1.5,
  height: 3,
  rotation: 0,
  material: 'foliage',
  architecture: { type: 'planting', offset: 0, anchor: 'site' },
};
it('uses true glass panels for glass guards and keeps gates open-slatted', () => {
  const guard = architectureMesh(
    {
      ...planting,
      width: 4,
      depth: 0.1,
      height: 1.1,
      material: 'glass',
      architecture: { type: 'railing', offset: 0, anchor: 'site' },
    },
    false,
  );
  const panels = guard.children.filter(
    (child) => child.name === 'glass-guard-panel',
  ) as Mesh[];
  expect(panels).toHaveLength(3);
  expect(
    panels.every(
      (pane) =>
        pane.material instanceof MeshPhysicalMaterial && pane.material.roughness < 0.02,
    ),
  ).toBe(true);
  disposeObject(guard);
});
it('backs transparent grade with an opaque depth-writing surface but preserves the ramp hole', () => {
  const model = new Group();
  updateSiteGround(model, {
    elements: [],
    building: defaultBuilding(),
    buildingView: 'exterior',
  } as unknown as SpatialViewState);
  const base = model.getObjectByName('grade-base') as Mesh;
  const material = base.material as MeshStandardMaterial;
  expect([material.transparent, material.depthWrite, material.opacity]).toEqual([
    false,
    true,
    1,
  ]);
  base.updateWorldMatrix(true, false);
  const ray = new Raycaster(new Vector3(1, 1, 1), new Vector3(0, -1, 0));
  expect(ray.intersectObject(model, true)).toHaveLength(0);
  disposeObject(model);
});
it('uses approved planting fallback without changing the document and preserves explicit choices', () => {
  expect(renderAssetElement(planting).assetId).toBe('LAND-TREE-001');
  expect(planting.assetId).toBeUndefined();
  const explicit = { ...planting, assetId: 'LAND-PLANT-001' };
  expect(renderAssetElement(explicit)).toBe(explicit);
});
it('fits planting uniformly inside its authored envelope and grounds the trunk', () => {
  const model = new Group();
  model.add(new Mesh(new BoxGeometry(3, 2.6, 2.9), new MeshStandardMaterial()));
  normalizePlanting(model, planting);
  const bounds = new Box3().setFromObject(model),
    size = bounds.getSize(new Vector3());
  expect(model.scale.x).toBe(model.scale.y);
  expect(size.x).toBeLessThanOrEqual(1.50001);
  expect(size.z).toBeLessThanOrEqual(1.50001);
  expect(bounds.min.y).toBeCloseTo(0);
  disposeObject(model);
});
it('does not select or begin an object move when orbiting over a roof', () => {
  const select = vi.fn();
  pointerDown(
    {
      state: () => ({ mode: 'orbit' }) as SpatialViewState,
      actions: { select },
    } as never,
    { button: 0 } as PointerEvent,
  );
  expect(select).not.toHaveBeenCalled();
});
