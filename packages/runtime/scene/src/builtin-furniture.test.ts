import { expect, it } from 'vitest';
import { Box3, Mesh, Vector3 } from 'three';
import type { BufferGeometry, Group } from 'three';
import type { Element } from '@house/editor-state';
import { objectMesh } from './meshes/object-mesh';
import { proxyOnly } from './proxy-kind';
import { disposeObject } from './dispose';

function checkBatches(group: Group): void {
  expect(group.children.length).toBeLessThanOrEqual(5);
  let triangles = 0;
  for (const child of group.children) {
    if (!(child instanceof Mesh)) throw new Error('Expected a furniture mesh');
    expect(child.castShadow && child.receiveShadow).toBe(true);
    const index = (child.geometry as BufferGeometry).getIndex();
    if (!index) throw new Error('Expected indexed geometry');
    triangles += index.count / 3;
  }
  expect(triangles).toBeGreaterThan(400);
  expect(triangles).toBeLessThan(3500);
}

it.each([
  ['BED', 1.8, 2.1, 0.6],
  ['CABINET', 0.6, 3, 2.5],
  ['CABINET', 1.6, 0.55, 0.9],
  ['VANITY', 1.4, 0.55, 0.85],
  ['KITCHEN', 2.2, 1, 0.9],
] as const)(
  'batches %s details inside its %s × %s footprint',
  (type, width, depth, height) => {
    const element: Element = {
      id: 'F',
      name: type,
      assetId: `BUILTIN-${type}`,
      kind: 'furniture',
      x: 2,
      y: 2,
      width,
      depth,
      height,
      rotation: 0,
      material: 'timber',
    };
    expect(proxyOnly(element)).toBe(false);
    const group = objectMesh(element, false);
    checkBatches(group);
    expect(group.position.x).toBe(element.x);
    const bounds = new Box3().setFromObject(group, true),
      size = bounds.getSize(new Vector3());
    expect(bounds.min.y).toBeCloseTo(0, 5);
    expect(size.x).toBeCloseTo(width, 5);
    expect(size.z).toBeCloseTo(depth, 5);
    disposeObject(group);
  },
);
