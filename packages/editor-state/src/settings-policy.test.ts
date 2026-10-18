import { expect, it } from 'vitest';
import {
  createEditorStore,
  preferencesChanged,
  defaultPreferences,
  elementDeleted,
  editUndone,
  catalogAssetPlaced,
  workspacePolicyChanged,
} from './index';
it('does not apply invalid persisted preference payloads', (): void => {
  const store = createEditorStore();
  store.dispatch(preferencesChanged({ units: 'unknown' }));
  expect(store.getState().preferences).toEqual(defaultPreferences);
});
it('blocks every authoring command for reviewer sessions', (): void => {
  const store = createEditorStore();
  store.dispatch(workspacePolicyChanged({ limit: 20, readOnly: true }));
  store.dispatch(elementDeleted('R01'));
  store.dispatch(catalogAssetPlaced('FUR-002-1'));
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements).toHaveLength(9);
  expect(store.getState().workspace.revision).toBe(0);
});
it('applies the configured history limit', (): void => {
  const store = createEditorStore();
  store.dispatch(workspacePolicyChanged({ limit: 1, readOnly: false }));
  store.dispatch(elementDeleted('F01'));
  store.dispatch(elementDeleted('D01'));
  expect(store.getState().workspace.past).toHaveLength(1);
});
