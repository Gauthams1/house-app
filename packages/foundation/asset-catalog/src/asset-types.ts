export interface AssetRecord {
  id: string;
  name: string;
  category: string;
  kind: string;
  status: string;
  source: string;
  license: string;
  texture: string;
  model: string;
  width: number;
  depth: number;
}

/** Catalog entries that can be placed: those with a model, vehicles and built-ins. */
export function isPlaceable(asset: AssetRecord): boolean {
  return Boolean(asset.model) || ['vehicle', 'builtin'].includes(asset.kind);
}
