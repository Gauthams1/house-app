import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
it('contains unique design inventory without dependency placeholders', (): void => {
  expect(assetCatalog).toHaveLength(128);
  expect(new Set(assetCatalog.map((asset): string => asset.id)).size).toBe(128);
  expect(assetCatalog.some((asset): boolean => asset.kind === 'dependency')).toBe(false);
});
it('has 20 textures and a local file for every model with local paths', (): void => {
  expect(assetCatalog.filter((asset): boolean => Boolean(asset.texture))).toHaveLength(
    20,
  );
  expect(assetCatalog.filter((asset): boolean => Boolean(asset.model))).toHaveLength(68);
  expect(assetCatalog.filter((entry) => entry.kind === 'model' && !entry.model)).toEqual(
    [],
  );
  expect(assetCatalog.every((asset): boolean => asset.width > 0 && asset.depth > 0)).toBe(
    true,
  );
});
it('ships the seven-species Henderson desert planting kit', (): void => {
  const kit = assetCatalog.filter((asset): boolean =>
    /^LAND-(SAGUARO|BARREL|AGAVE|YUCCA|OCOTILLO|PALOVERDE|GRASS)-/.test(asset.id),
  );
  expect(kit.map((asset): string => asset.id).sort()).toEqual([
    'LAND-AGAVE-001',
    'LAND-BARREL-001',
    'LAND-GRASS-001',
    'LAND-OCOTILLO-001',
    'LAND-PALOVERDE-001',
    'LAND-SAGUARO-001',
    'LAND-YUCCA-001',
  ]);
  expect(
    kit.every(
      (asset): boolean =>
        asset.category === 'Vegetation' && asset.license === 'Project owned',
    ),
  ).toBe(true);
  expect(kit.every((asset): boolean => asset.width < 6 && asset.depth < 6)).toBe(true);
});
it('ships a three-variant deterministic rock kit as site props', (): void => {
  const rocks = assetCatalog.filter((asset): boolean =>
    asset.id.startsWith('LAND-ROCK-'),
  );
  expect(rocks.map((asset): string => asset.id)).toEqual([
    'LAND-ROCK-001',
    'LAND-ROCK-002',
    'LAND-ROCK-003',
  ]);
  expect(
    rocks.every(
      (asset): boolean =>
        asset.category === 'Site props' &&
        asset.model === `./library/${asset.id}/model.glb`,
    ),
  ).toBe(true);
});
