export interface AssetRecord {
  id: string;
  name: string;
  category: string;
  kind: string;
  status: string;
  source: string;
  license: string;
  /** Who to name, where the licence asks for it. */
  credit?: string;
  texture: string;
  model: string;
  width: number;
  depth: number;
}

/** Catalog entries that can be placed: those with a model and built-ins. */
export function isPlaceable(asset: AssetRecord): boolean {
  return Boolean(asset.model) || asset.kind === 'builtin';
}
