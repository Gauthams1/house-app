import type { AssetRecord } from './asset-types';
const rows: [string, string, number, number][] = [
  ['BED', 'Upholstered oak bed', 1.8, 2.1],
  ['CABINET', 'Oak storage cabinet', 1.6, 0.55],
  ['VANITY', 'Stone basin vanity', 1.4, 0.55],
  ['KITCHEN', 'Stone kitchen island', 2.2, 1],
];
export const builtinAssets: AssetRecord[] = rows.map(([id, name, width, depth]) => ({
  id: `BUILTIN-${id}`,
  name,
  width,
  depth,
  category: 'Furniture',
  kind: 'builtin',
  status: 'Ready',
  source: 'House original procedural geometry',
  license: 'Project owned',
  texture: '',
  model: '',
}));
