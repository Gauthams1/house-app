import {
  assetCatalog,
  assetCategoryName,
  isPlaceable,
  shortAssetName,
} from '@house/editor-state';
import type { AssetRecord } from '@house/editor-state';
/** A catalogue entry in the words people read. */
export interface LibraryItem {
  id: string;
  name: string;
  category: string;
  source: string;
  licence: string;
  /** What the licence says besides its name. */
  licenceNote?: string | undefined;
  /** Its picture or model is a file that came with Home. */
  file: boolean;
  /** It works without a connection: as a file, or because Home draws it itself. */
  offline: boolean;
  /** It has a footprint, so it can stand in a plan. */
  placeable: boolean;
  asset: AssetRecord;
}
export interface ItemFilter {
  text: string;
  /** Name of a category, or nothing for all. */
  category: string;
  offline: boolean;
  /** Ids to stay within, when only favourites are asked for. */
  favourites?: readonly string[] | undefined;
}
const HOME = 'Made by Home';
/** The one sky that comes with Home. The catalogue names another that does not. */
const SKY = 'ENV-001';
/** Vehicles look like real models, whoever made them. */
export const TRADEMARKS = "Brand marks remain their owners' trademarks.";
const hasFile = ({ id, texture, model }: AssetRecord): boolean =>
  [texture, model].some(Boolean) || id === SKY;
export const libraryItems: LibraryItem[] = assetCatalog.map((asset) => ({
  id: asset.id,
  name: shortAssetName(asset.name),
  category: assetCategoryName(asset.category),
  source: sourceName(asset),
  licence: licenceName(asset.license),
  licenceNote: noteOf(asset),
  file: hasFile(asset),
  offline: hasFile(asset) || isPlaceable(asset),
  placeable: isPlaceable(asset),
  asset,
}));
/** The people whose licence asks to be named. */
export const licenceCredits: string[] = assetCatalog.flatMap(
  ({ credit }) => credit ?? [],
);
/** Drawn from its footprint or shown by its texture. Everything else has no look yet. */
export function hasPicture({ placeable, asset }: LibraryItem): boolean {
  return placeable || Boolean(asset.texture);
}
export const itemCategories: string[] = [...new Set(libraryItems.map((i) => i.category))];
/** Licences and how many items come under each, the largest group first. */
export const licenceCounts: [licence: string, items: number][] = countBy(
  libraryItems.map((i) => i.licence),
);
export function findItems(filter: ItemFilter): LibraryItem[] {
  const text = filter.text.trim().toLowerCase();
  return libraryItems.filter(
    (item) =>
      (!filter.category || item.category === filter.category) &&
      (!filter.offline || item.offline) &&
      (filter.favourites?.includes(item.id) ?? true) &&
      `${item.name} ${item.category} ${item.id}`.toLowerCase().includes(text),
  );
}
/** Who made it, without file names: they mean nothing outside the catalogue. */
function sourceName({ source }: AssetRecord): string {
  const [maker = source] = source.split(' · ');
  return /^(house|original project|generate in app|procedural)/i.test(maker)
    ? HOME
    : maker;
}
/** Home needs no licence for what it draws itself. */
function licenceName(license: string): string {
  const [name = license] = license.split(';');
  return /^(project[- ](owned|authored)|N\/A)/i.test(name)
    ? HOME
    : name.replace('CC0-', 'CC0 ').replace('CC-BY-', 'CC BY ');
}
/** The credit a licence asks for, then whose the brand marks are. */
function noteOf({ credit, license }: AssetRecord): string | undefined {
  const marks = license.includes('trademarks') ? TRADEMARKS : undefined;
  return [credit, marks].filter(Boolean).join(' ') || undefined;
}
function countBy(names: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a);
}
