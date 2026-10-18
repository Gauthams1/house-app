import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
it('contains unique design inventory without dependency placeholders', (): void => {
  expect(assetCatalog).toHaveLength(117);
  expect(new Set(assetCatalog.map((asset): string => asset.id)).size).toBe(117);
  expect(assetCatalog.some((asset): boolean => asset.kind === 'dependency')).toBe(false);
});
it('has 19 textures and 23 measured models with local paths', (): void => {
  expect(assetCatalog.filter((asset): boolean => Boolean(asset.texture))).toHaveLength(
    19,
  );
  expect(assetCatalog.filter((asset): boolean => Boolean(asset.model))).toHaveLength(23);
  expect(assetCatalog.every((asset): boolean => asset.width > 0 && asset.depth > 0)).toBe(
    true,
  );
});
