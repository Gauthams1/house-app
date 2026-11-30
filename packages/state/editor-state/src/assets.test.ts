import { expect, it } from 'vitest';
import { assetCatalog } from '@house/project-model';
import { createEditorStore } from './index';
import { catalogAssetPlaced, editUndone } from './workspace-slice';
it('places measured assets and supports undo', (): void => {
  const store = createEditorStore();
  store.dispatch(catalogAssetPlaced('FUR-002-1'));
  const placed = store.getState().workspace.elements.at(-1);
  expect(placed?.assetId).toBe('FUR-002-1');
  expect(placed?.width).toBe(
    assetCatalog.find((asset): boolean => asset.id === 'FUR-002-1')?.width,
  );
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements).toHaveLength(9);
});
it.each(['missing', 'FUR-006', 'MAT-005'])('rejects nonplaceable %s', (id): void => {
  const store = createEditorStore();
  store.dispatch(catalogAssetPlaced(id));
  expect(store.getState().workspace.revision).toBe(0);
});
