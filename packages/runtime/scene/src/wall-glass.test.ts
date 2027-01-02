import { expect, it } from 'vitest';
import { MeshPhysicalMaterial } from 'three';
import type { Element } from '@house/editor-state';
import { wallMaterials } from './surfaces/wall-materials';
it('renders physically transmissive glass independently from opaque interior finishes', (): void => {
  const room: Element = {
    id: 'R1',
    name: 'Room',
    kind: 'room',
    x: 3,
    y: 2,
    width: 2,
    depth: 4.8,
    rotation: 0,
    material: 'blue',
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
