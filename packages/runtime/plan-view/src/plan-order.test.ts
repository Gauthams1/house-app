import { expect, it } from 'vitest';
import type { Element, ElementKind } from '@house/editor-state';
import { planOrder } from './plan-order';

function el(id: string, kind: ElementKind): Element {
  return {
    id,
    name: id,
    kind,
    x: 0,
    y: 0,
    width: 1,
    depth: 1,
    rotation: 0,
    material: 'stone',
  };
}
const ids = (elements: Element[]): string[] => planOrder(elements).map((e) => e.id);

it('draws components under rooms, rooms under objects, voids on top', () => {
  const mixed = [
    el('V', 'void'),
    el('F', 'furniture'),
    el('R', 'room'),
    el('C', 'component'),
  ];
  expect(ids(mixed)).toEqual(['C', 'R', 'F', 'V']);
});

it('ranks every hosted object kind together between rooms and voids', () => {
  const hosted: ElementKind[] = ['furniture', 'door', 'window', 'stair', 'ramp'];
  const mixed = [el('V', 'void'), ...hosted.map((k) => el(k, k)), el('R', 'room')];
  expect(ids(mixed)).toEqual(['R', ...hosted, 'V']);
});

it('keeps the input order among equal ranks and does not mutate the input', () => {
  const input = [
    el('W', 'window'),
    el('D', 'door'),
    el('S', 'stair'),
    el('F', 'furniture'),
  ];
  const before = input.map((e) => e.id);
  expect(ids(input)).toEqual(['W', 'D', 'S', 'F']);
  expect(input.map((e) => e.id)).toEqual(before);
});
