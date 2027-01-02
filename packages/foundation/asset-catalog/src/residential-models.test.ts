import { it, expect } from 'vitest';
import { assetCatalog } from './asset-catalog';
import { isPlaceable } from './asset-types';

it.each([
  'CAR-glc',
  'CAR-es350',
  'CAR-camry-2026',
  'BIKE-int650',
  'FUR-001',
  'KIT-004',
  'LGT-003',
  'VEG-004',
])('offers a local, measured %s', (id) => {
  const entry = assetCatalog.find((a) => a.id === id);
  if (!entry) throw new Error(id);
  expect(isPlaceable(entry)).toBe(true);
  expect(entry.model).toMatch(/^\.\/library\/[\w-]+\/[\w-]+\.glb$/);
  expect(entry.width).toBeGreaterThan(0);
  expect(entry.depth).toBeGreaterThan(0);
});
