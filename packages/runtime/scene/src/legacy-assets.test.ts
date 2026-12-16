import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import { resolveSceneAsset, proxyOnly } from './proxy-kind';

it('resolves villa placeholders for display only and keeps deliberate asset choices', () => {
  const entry: Element = {
    id: 'B',
    name: 'Master WC (measured proxy)',
    kind: 'furniture',
    x: 1,
    y: 1,
    width: 0.5,
    depth: 0.7,
    rotation: 0,
    material: 'stone',
  };
  expect(resolveSceneAsset(entry).assetId).toBe('KIT-004');
  expect(entry.assetId).toBeUndefined();
  expect(proxyOnly(entry)).toBe(false);
  const edited = { ...entry, assetId: 'BUILTIN-BED' };
  expect(resolveSceneAsset(edited)).toBe(edited);
  expect(proxyOnly({ ...entry, name: 'Custom WC' })).toBe(true);
});
