import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
import { currentAssetId } from './retired-assets';
const ids = assetCatalog.map((a) => a.id);
it('offers three cars', () => {
  const cars = ids.filter((id) => /^(CAR|VEH)-/.test(id));
  expect(cars.sort()).toEqual(['CAR-camry-2026', 'CAR-es350', 'CAR-glc']);
});
it.each(['VEH-CAR', 'VEH-001', 'VEH-002', 'CAR-gls'])(
  'has a car to stand in for %s',
  (id) => {
    expect(ids).not.toContain(id);
    expect(ids).toContain(currentAssetId(id));
  },
);
it('leaves every other id as it is', () => {
  expect(ids.map(currentAssetId)).toEqual(ids);
  expect(currentAssetId('NOPE')).toBe('NOPE');
});
