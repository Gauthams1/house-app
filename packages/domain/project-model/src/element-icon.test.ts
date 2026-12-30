import { expect, it } from 'vitest';
import type { ModelElement as Element } from './element-schema';
import { elementIcon } from './element-icon';

function element(kind: Element['kind'], more: Partial<Element> = {}): Element {
  return {
    id: 'E1',
    name: 'Element',
    kind,
    x: 0,
    y: 0,
    width: 1,
    depth: 1,
    rotation: 0,
    material: '',
    ...more,
  };
}

it('shows building parts by their own type', () => {
  const architecture = {
    type: 'parapet',
    offset: 0,
    anchor: 'floor',
    finish: 'plain',
  } as unknown as NonNullable<Element['architecture']>;
  expect(elementIcon(element('component', { architecture }))).toBe('parapet');
  expect(elementIcon(element('component'))).toBe('building');
});

it.each([
  ['CAR-es350', 'vehicle'],
  ['LAND-TREE-001', 'planting'],
  ['BIKE-int650', 'vehicle'],
  ['VEG-004', 'planting'],
  ['SITE-004-1', 'environment'],
  ['SITE-001', 'solar'],
  ['KIT-002', 'kitchen'],
  ['KIT-004', 'bath'],
  ['FUR-001', 'furniture'],
] as const)('shows %s as %s', (assetId, icon) => {
  expect(elementIcon(element('furniture', { assetId }))).toBe(icon);
});

it('names a stair, an opening in the floor and a room apart', () => {
  expect(
    ['stair', 'void', 'room'].map((kind) =>
      elementIcon(element(kind as Element['kind'])),
    ),
  ).toEqual(['stairs', 'void', 'room']);
});
