import { expect, it } from 'vitest';
import { assetCatalog, isPlaceable } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { car, motorcycle, tree } from './outdoor';
import { bed, plainObject, sofa } from './furniture';
import { light, toilet } from './fixtures';
import { pathExtent } from './path-extent-fixture';
import { metreGrid } from './ItemSymbol';
import { drawFor, isPlant, planSymbol } from './symbol-kind';
const element = (over: Partial<Element>): Element => ({
  id: 'F1',
  name: 'Thing',
  kind: 'furniture',
  x: 0,
  y: 0,
  width: 2,
  depth: 1,
  rotation: 0,
  material: 'stone',
  ...over,
});
const placeable = assetCatalog.filter((a) => isPlaceable(a));

it('has a drawn symbol for every catalogue object, except flat things that are boxes', () => {
  const plain = placeable
    .filter((a) => drawFor(element({ assetId: a.id })) === plainObject)
    .map((a) => a.id);
  expect(plain).toEqual(['SITE-003', 'DEC-002', 'DEC-003', 'DEC-002-1']);
});
it.each(placeable.map((a) => [a.id, a.name] as const))(
  'keeps the symbol for %s (%s) inside its real footprint',
  (assetId) => {
    const asset = placeable.find((a) => a.id === assetId);
    const [width, depth] = [asset?.width ?? 1, asset?.depth ?? 1];
    const { body, detail } = planSymbol(element({ assetId, width, depth }));
    expect(`${body}${detail}`).not.toMatch(/NaN|Infinity|undefined/);
    const e = pathExtent(body + detail);
    expect(e.left).toBeGreaterThanOrEqual(-width / 2 - 0.011);
    expect(e.right).toBeLessThanOrEqual(width / 2 + 0.011);
    expect(e.top).toBeGreaterThanOrEqual(-depth / 2 - 0.011);
    expect(e.bottom).toBeLessThanOrEqual(depth / 2 + 0.011);
  },
);
it('draws a lamp over the dining table as a lamp', () => {
  const pendant = placeable.find((a) => a.name === 'Dining pendant');
  expect(drawFor(element({ assetId: pendant?.id }))).toBe(light);
});
it('uses the catalogue item before a name the person typed', () => {
  expect(drawFor(element({ assetId: 'FUR-001-ALT', name: 'My bed' }))).toBe(sofa);
  expect(drawFor(element({ name: 'WC 2 (measured proxy)' }))).toBe(toilet);
  expect(drawFor(element({ name: 'Mystery' }))).toBe(plainObject);
});
it('draws site planting as a tree, as in 3D, whatever its bed is called', () => {
  const bed = element({
    name: 'Tropical planting',
    kind: 'component',
    architecture: { type: 'planting', offset: 0, anchor: 'site' },
  });
  expect(drawFor(bed)).toBe(tree);
  expect(isPlant(bed)).toBe(true);
  expect(isPlant(element({ name: 'Agave' }))).toBe(true);
  expect(isPlant(element({ name: 'Boulder' }))).toBe(false);
});
it('tells a motorcycle from a car', () => {
  expect(drawFor(element({ assetId: 'BIKE-int650' }))).toBe(motorcycle);
  expect(drawFor(element({ assetId: 'CAR-glc' }))).toBe(car);
});
// The 3D headboard stands at the back (-y) of the bed; the plan must agree.
it('puts pillows at the back of the bed', () => {
  const pillows = bed(1.8, 2.1).detail.split('M').slice(2, 4).join('M');
  expect(pathExtent(`M${pillows}`).bottom).toBeLessThan(-0.3);
});
it('starts the metre grid at the corner of an item, so its size can be counted', () => {
  const lines = metreGrid({ width: 2, depth: 1 }, 3);
  expect(lines.match(/V/g)).toHaveLength(3);
  expect(lines).toContain('M-50.0 -75.0 V75.0M0.0 -75.0 V75.0M50.0 -75.0 V75.0');
  expect(lines).toContain('M-75.0 -25.0H75.0');
});
