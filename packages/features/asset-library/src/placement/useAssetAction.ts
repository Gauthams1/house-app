import { useStore } from 'react-redux';
import { elementChanged, catalogAssetPlaced } from '@house/editor-state';
import type { RootState, Element, AssetRecord } from '@house/editor-state';
export function useAssetAction(
  selected: Element | undefined,
  onPlaced: (id: string) => void,
): (asset: AssetRecord) => void {
  const store = useStore<RootState>();
  return (asset): void => {
    if (asset.texture && selected?.kind === 'room')
      store.dispatch(elementChanged({ ...selected, material: asset.id }));
    if (!asset.model && !['vehicle', 'builtin'].includes(asset.kind)) return;
    store.dispatch(catalogAssetPlaced(asset.id));
    const placed = store.getState().workspace.elements.at(-1);
    if (placed?.assetId === asset.id) onPlaced(placed.id);
  };
}
