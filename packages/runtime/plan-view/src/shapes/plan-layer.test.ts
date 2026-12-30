import { expect, it } from 'vitest';
import type { Element, ElementKind } from '@house/editor-state';
import { cutState, layerOf, planLayers } from './plan-layer';
import { floorFinish } from './floor-finish';
const el = (id: string, kind: ElementKind, over: Partial<Element> = {}): Element => ({
  id,
  name: id,
  kind,
  x: 0,
  y: 0,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'stone',
  ...over,
});
const component = (
  type: NonNullable<Element['architecture']>['type'],
  offset: number,
  height: number,
): Element =>
  el(type, 'component', { height, architecture: { type, offset, anchor: 'building' } });
const ids = (elements: Element[]): string[] => elements.map((e) => e.id);

it('sorts elements into the layers they are drawn in', () => {
  const layers = planLayers([
    el('window', 'window'),
    el('void', 'void'),
    el('sofa', 'furniture'),
    component('column', 0, 3.2),
    el('door', 'door'),
    el('room', 'room'),
    component('canopy', 3.2, 0.2),
    component('lawn', -0.15, 0.08),
    component('planting', 0, 3),
  ]);
  expect(Object.entries(layers).map(([layer, e]) => [layer, ...ids(e)])).toEqual([
    ['ground', 'lawn'],
    ['planting', 'planting'],
    ['floor', 'room'],
    ['circulation', 'void'],
    ['object', 'sofa'],
    ['overhead', 'canopy'],
    ['opening', 'window', 'door'],
    ['structure', 'column'],
  ]);
});
it('keeps the given order inside a layer and leaves the input alone', () => {
  const input = [el('b', 'furniture'), el('a', 'furniture'), el('r', 'room')];
  expect(ids(planLayers(input).object)).toEqual(['b', 'a']);
  expect(ids(input)).toEqual(['b', 'a', 'r']);
});
it.each([
  ['a column', component('column', 0, 3.2), 'cut'],
  ['a boundary wall', component('boundary', 0, 1.5), 'cut'],
  ['a balcony guard', component('railing', 0, 1.1), 'below'],
  ['a canopy', component('canopy', 3.2, 0.22), 'above'],
] as const)('places %s by its real height', (_, element, state) => {
  expect(cutState(element)).toBe(state);
});
it('lets a tree crown pass under the floors, while a pot plant stands on them', () => {
  const plant = (name: string, height: number): Element =>
    el(name, 'furniture', { name, height });
  expect(layerOf(plant('Saguaro cactus', 4))).toBe('planting');
  expect(layerOf(plant('Indoor plant', 1.4))).toBe('object');
  expect(layerOf(plant('Wardrobe', 2.7))).toBe('object');
});
it('tells a paved surface from a low guard', () => {
  expect(layerOf(component('path', -0.1, 0.1))).toBe('ground');
  expect(layerOf(component('railing', 0, 1.1))).toBe('structure');
});
it.each([
  ['MAT-004', 'tile'],
  ['MAT-005', 'timber'],
  ['timber', 'timber'],
  ['stone', 'stone'],
  ['MAT-009', 'paving'],
  ['MAT-011', 'gravel'],
  ['MAT-010', 'concrete'],
  ['SURF-grass', 'grass'],
  ['unknown', 'plain'],
])('hatches %s as %s', (material, finish) => {
  expect(floorFinish(material)).toBe(finish);
});
