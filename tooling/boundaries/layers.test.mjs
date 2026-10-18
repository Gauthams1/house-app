import { expect, it } from 'vitest';
import { assertDependency, assertAcyclic } from './layers.mjs';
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
