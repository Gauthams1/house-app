import { assetCatalog } from './asset-catalog';
import { assetCategoryName, shortAssetName } from './asset-names';
import { isPlaceable } from './asset-types';
import type { AssetRecord } from './asset-types';
export interface AssetQuery {
  /** Every word has to be somewhere in the name, the category or the id. */
  typed: string;
  /** One category, or All. */
  category: string;
  /** Leaves out what has no drawing or file on this device. */
  offline: boolean;
}
export interface FoundAssets {
  items: AssetRecord[];
  /** How many more there are in the other categories. */
  elsewhere: number;
}
const words = new Map(
  assetCatalog.map((a): [string, string] => [
    a.id,
    `${a.name} ${shortAssetName(a.name)} ${a.id} ${a.category} ${assetCategoryName(a.category)}`.toLowerCase(),
  ]),
);
/** All, and then the categories in the order of the catalogue. */
export const assetCategories = [
  'All',
  ...new Set(assetCatalog.map((a): string => a.category)),
];
/** True for what the app can show without a connection: a file, or its own drawing. */
export function isOffline(asset: AssetRecord): boolean {
  return Boolean(asset.texture) || isPlaceable(asset);
}
export function findAssets({ typed, category, offline }: AssetQuery): FoundAssets {
  const looked = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const all = assetCatalog.filter(
    (a): boolean =>
      (!offline || isOffline(a)) &&
      looked.every((word): boolean => words.get(a.id)?.includes(word) ?? false),
  );
  if (category === 'All') return { items: all, elsewhere: 0 };
  const items = all.filter((a): boolean => a.category === category);
  return { items, elsewhere: all.length - items.length };
}
/** Who made it, and what you may do with it. */
export function assetOrigin({ source, license }: AssetRecord): string {
  if (/cc0/i.test(license)) return `${source.split(' · ')[0] ?? source} · CC0 1.0`;
  const own = /project|procedural|house|generate/i.test(`${source} ${license}`);
  return own ? 'Made by Home' : license || 'Licence not recorded';
}
