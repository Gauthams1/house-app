import { expect, it } from 'vitest';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Texture,
} from 'three';
import { prepareVegetation } from './vegetation-materials';
import { disposeObject } from '../dispose';

function stem(): BufferGeometry {
  return new BufferGeometry().setAttribute(
    'position',
    new Float32BufferAttribute([0, 0, 0, 0, 1, 0, 0, 2, 0], 3),
  );
}

it('preserves masked leaf coverage and bakes compact canopy shade without changing bark', () => {
  const leaves = new MeshStandardMaterial({ map: new Texture(), alphaTest: 0.35 }),
    leaf = new Mesh(stem(), leaves),
    bark = new Mesh(stem(), new MeshStandardMaterial({ map: new Texture() })),
    group = new Group().add(leaf, bark);
  prepareVegetation(group);
  const color = leaf.geometry.getAttribute('color');
  expect(color.array.byteLength).toBe(9);
  expect(color.getY(0)).toBeLessThan(color.getY(2));
  expect(leaves.alphaToCoverage).toBe(true);
  expect(leaves.alphaTest).toBe(0.35);
  expect(bark.geometry.hasAttribute('color')).toBe(false);
  disposeObject(group);
});

it('shades shared procedural plant geometry once and retains authored vertex alpha', () => {
  const colors = new Float32BufferAttribute([1, 0.5, 0, 0.4, 1, 1, 1, 1, 1, 1, 1, 1], 4),
    geometry = stem().setAttribute('color', colors),
    material = new MeshStandardMaterial({ vertexColors: true }),
    group = new Group().add(new Mesh(geometry, material), new Mesh(geometry, material));
  prepareVegetation(group);
  expect(geometry.getAttribute('color')).toBe(colors);
  expect(colors.getY(0)).toBeCloseTo(0.29);
  expect(colors.getW(0)).toBeCloseTo(0.4);
  expect(colors.getZ(0)).toBe(0);
  disposeObject(group);
});
