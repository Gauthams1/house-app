import { expect, it } from 'vitest';
import { Group, InstancedMesh } from 'three';
import { palmMesh } from './meshes/palm-mesh';
import { disposeObject } from './dispose';
it('replaces a sphere canopy with bounded instanced pinnate foliage', () => {
  const group = palmMesh(
    {
      id: 'P',
      name: 'Plant',
      kind: 'component',
      x: 0,
      y: 0,
      width: 1.5,
      depth: 1.5,
      height: 3,
      rotation: 0,
      material: 'foliage',
    },
    new Group(),
  );
  const canopy = group.children.find(
    (child) => child instanceof InstancedMesh,
  ) as InstancedMesh;
  expect(canopy.count).toBe(264);
  expect(canopy.geometry.getAttribute('position').count).toBe(5);
  expect(canopy.instanceColor).toBeDefined();
  expect(canopy.castShadow).toBe(true);
  disposeObject(group);
});
