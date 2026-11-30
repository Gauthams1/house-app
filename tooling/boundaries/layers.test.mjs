import { expect, it } from 'vitest';
import { assertDependency, assertAcyclic, assertGroupOrder } from './layers.mjs';
it('rejects upward feature imports and UI dependencies on editor state', () => {
  expect(() => assertDependency('settings', 'editor-ui')).toThrow('cannot depend');
  expect(() => assertDependency('ui', 'editor-state')).toThrow('cannot depend');
  expect(() => assertDependency('workspace-shell', 'properties-panel')).toThrow(
    'cannot depend',
  );
  expect(() => assertDependency('properties-panel', 'building-controls')).not.toThrow();
});
it('rejects indirect workspace cycles', () => {
  expect(() => assertAcyclic({ a: ['b'], b: ['c'], c: ['a'] }, 'a')).toThrow(
    'Package cycle',
  );
  expect(() => assertAcyclic({ a: ['b', 'c'], b: ['c'], c: [] }, 'a')).not.toThrow();
});
it('rejects imports that point to a higher group and allows lower or same', () => {
  expect(() => assertGroupOrder('scene', 'runtime', 'settings', 'features')).toThrow(
    'higher group',
  );
  expect(() => assertGroupOrder('ui', 'foundation', 'scene', 'runtime')).toThrow(
    'higher group',
  );
  expect(() =>
    assertGroupOrder('settings', 'features', 'desktop-bridge', 'foundation'),
  ).not.toThrow();
  expect(() =>
    assertGroupOrder('properties-panel', 'features', 'building-controls', 'features'),
  ).not.toThrow();
});
