import { expect, it } from 'vitest';
import { Mesh, MeshPhysicalMaterial } from 'three';
import type { Element } from '@house/editor-state';
import { wallMaterials } from './surfaces/wall-materials';
import { carMesh } from './meshes/car-mesh';
import { proxyOnly } from './proxy-kind';
import { disposeObject } from './dispose';
const car: Element = {
  id: 'F1',
  name: 'Car',
  kind: 'furniture',
  x: 3,
  y: 2,
  width: 2,
  depth: 4.8,
  rotation: 0,
  material: 'blue',
  assetId: 'VEH-CAR',
};
it('renders physically transmissive glass independently from opaque interior finishes', (): void => {
  const room: Element = {
    ...car,
    kind: 'room',
    finishes: { interior: 'plaster', exterior: 'glass', thickness: 0.2 },
  };
  const materials = wallMaterials(room);
  expect(materials[0]?.transparent).toBe(false);
  expect(materials[1]).toBeInstanceOf(MeshPhysicalMaterial);
  const glass = materials[1] as MeshPhysicalMaterial;
  expect(glass.transmission).toBeGreaterThan(0.9);
  expect(glass.ior).toBe(1.5);
  expect(glass.opacity).toBe(1);
  materials.forEach((material): void => {
    material.dispose();
  });
});
it('creates a selectable passenger car body, cabin and four wheels without a GLB download', (): void => {
  const mesh = carMesh(car, false);
  expect(proxyOnly(car)).toBe(false);
  expect(mesh.name).toBe('F1');
  expect(mesh.children.filter((e): boolean => e instanceof Mesh)).toHaveLength(6);
  expect(mesh.position.x).toBe(3);
  disposeObject(mesh);
});
