import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
import { assetCategories, assetOrigin, findAssets } from './asset-search';
import type { AssetQuery } from './asset-search';
const find = (query: Partial<AssetQuery>): string[] =>
  findAssets({ typed: '', category: 'All', offline: false, ...query }).items.map(
    (a) => a.id,
  );
it('finds an item by any words of its name, category or id, in any order', () => {
  expect(find({ typed: 'sofa' })).toEqual(['FUR-001', 'FUR-001-ALT']);
  expect(find({ typed: '  Sofa MAIN ' })).toEqual(['FUR-001']);
  expect(find({ typed: 'fur-006' })).toEqual(['FUR-006']);
  expect(find({ typed: 'kitchen and bath shower' })).toContain('KIT-006');
  expect(find({ typed: 'no such thing' })).toEqual([]);
});
it('finds an item by the name that people read and by the one in the catalogue', () => {
  expect(find({ typed: 'sink tap' })).toEqual(['KIT-002']);
  expect(find({ typed: 'faucet' })).toEqual(['KIT-002']);
});
it('says how many more the other categories have', () => {
  const found = findAssets({ typed: 'stone', category: 'Furniture', offline: false });
  expect(found.items.length).toBeGreaterThan(0);
  expect(found.elsewhere).toBe(find({ typed: 'stone' }).length - found.items.length);
  expect(found.elsewhere).toBeGreaterThan(0);
});
it('leaves out what has neither a file nor a drawing on this device', () => {
  const parts = { category: 'Procedural geometry' };
  expect(find(parts)).toHaveLength(25);
  expect(find({ ...parts, offline: true })).toEqual([]);
  expect(find({ category: 'Furniture', offline: true })).toHaveLength(21);
});
it('lists every category once', () => {
  expect(assetCategories[0]).toBe('All');
  expect(new Set(assetCategories).size).toBe(assetCategories.length);
  const counted = assetCategories.slice(1).map((category) => find({ category }).length);
  expect(counted.reduce((a, b) => a + b)).toBe(assetCatalog.length);
});
it('names the maker and the licence of every item', () => {
  const origin = (id: string): string => {
    const asset = assetCatalog.find((a) => a.id === id);
    return asset ? assetOrigin(asset) : '';
  };
  expect(origin('FUR-001')).toBe('Made by Home');
  expect(origin('FUR-002')).toBe('Poly Haven · CC0 1.0');
  expect(origin('SURF-sand')).toBe('Poly Haven · CC0 1.0');
  expect(origin('VEH-001')).toBe('Made by Home');
  expect(origin('GEO-001')).toBe('Made by Home');
  expect(assetCatalog.map(assetOrigin)).not.toContain('Licence not recorded');
});
