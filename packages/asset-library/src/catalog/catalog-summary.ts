import { assetCatalog } from '@house/editor-state';
export const catalogSummary = {
  total: assetCatalog.length,
  textures: assetCatalog.filter((asset) => asset.texture).length,
  models: assetCatalog.filter((asset) => asset.model).length,
};
