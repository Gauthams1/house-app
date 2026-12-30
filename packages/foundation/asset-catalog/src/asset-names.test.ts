import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
import { assetCategoryName, shortAssetName } from './asset-names';
it('gives every catalogue item a readable name of its own', () => {
  const names = assetCatalog.map((asset): string => shortAssetName(asset.name));
  for (const name of names) expect(name).not.toMatch(/[/+·_]|HDRI|CC0/);
  const twice = names.filter((name, i): boolean => names.indexOf(name) !== i);
  expect(twice).toEqual([]);
});
it('follows the rule, the list of exceptions and the mark for approximate cars', () => {
  expect(shortAssetName('Saguaro · procedural, ribbed and detailed')).toBe('Saguaro');
  expect(shortAssetName('Washer/dryer')).toBe('Washer and dryer');
  expect(shortAssetName('Stone · Travertine003')).toBe('Travertine');
  expect(shortAssetName('Lexus ES 350 · custom approximation')).toBe(
    'Lexus ES 350 (approx.)',
  );
});
it('names categories without signs', () => {
  for (const { category } of assetCatalog)
    expect(assetCategoryName(category)).not.toMatch(/[/+·]|Procedural/);
});
