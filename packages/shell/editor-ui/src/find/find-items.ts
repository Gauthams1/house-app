import { sortedFloors } from '@house/editor-react';
import type { Floor } from '@house/editor-react';
import {
  assetCatalog,
  assetCategoryName,
  elementLabel,
  isPlaceable,
  kindName,
  shortAssetName,
} from '@house/editor-state';
import type { AssetRecord, Element, RootState } from '@house/editor-state';
/** Enough to see that more words are needed. */
const MOST = { elements: 40, assets: 12 };
export interface FoundElement {
  element: Element;
  /** Only when the house has floors. */
  floor: Floor | undefined;
}
export interface Found {
  elements: FoundElement[];
  assets: AssetRecord[];
}
type House = Pick<RootState['workspace'], 'elements' | 'building' | 'activeLevel'>;
const plain = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const wordsOf = (text: string): string[] => plain(text).split(/\s+/).filter(Boolean);
const library = assetCatalog
  .filter(isPlaceable)
  .map((asset): [AssetRecord, string] => [
    asset,
    plain(
      `${shortAssetName(asset.name)} ${asset.id} ${assetCategoryName(asset.category)}`,
    ),
  ]);
/** Looks on every floor and in the library. All words must be there; the best come first. */
export function findItems(text: string, house: House): Found {
  const words = wordsOf(text);
  if (!words.length) return { elements: [], assets: [] };
  const has = (content: string): boolean => words.every((w) => content.includes(w));
  const floors = house.building ? sortedFloors(house.building) : [];
  const rank = ranking(plain(text.trim()), house.building && house.activeLevel);
  const rooms = new Map(house.elements.map((e): [string, string] => [e.id, e.name]));
  const label = (e: Element): string => elementLabel(e, (id) => rooms.get(id));
  return {
    elements: house.elements
      .filter((e) => has(plain(`${e.name} ${label(e)} ${e.id} ${kindName(e)}`)))
      .map((element): [Element, number] => [element, rank(element)])
      .sort(([, a], [, b]) => a - b)
      .slice(0, MOST.elements)
      .map(([element]) => ({
        element,
        floor: floors.find((floor) => floor.id === levelOf(element)),
      })),
    assets: library
      .filter(([, content]) => has(content))
      .slice(0, MOST.assets)
      .map(([asset]) => asset),
  };
}
const levelOf = (e: Element): string => e.levelId ?? 'G';
/** An exact id first, an exact name, names that start so, rooms, and the current floor. */
function ranking(text: string, current: string | undefined): (e: Element) => number {
  return (e) =>
    (plain(e.id) === text ? -9 : 0) +
    (plain(e.name) === text ? -4 : 0) +
    (plain(e.name).startsWith(text) ? 0 : 3) +
    (e.kind === 'room' ? 0 : 2) +
    (current === undefined || levelOf(e) === current ? 0 : 1);
}
