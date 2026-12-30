import { libraryItems } from '../inventory/library-items';
import type { LibraryItem } from '../inventory/library-items';
export interface LibraryFilter {
  typed: string;
  /** Name of one category, or nothing for all of them. */
  category: string;
  /** Leaves out what cannot be used without a connection. */
  offline: boolean;
}
export interface Found {
  items: LibraryItem[];
  /** How many more there are in the other categories. */
  elsewhere: number;
}
/** The name in the catalogue counts as well: it says more than the one on the tile. */
const texts = new Map(
  libraryItems.map((item): [LibraryItem, string] => [
    item,
    `${item.name} ${item.asset.name} ${item.category} ${item.id}`.toLowerCase(),
  ]),
);
/** Every word has to occur, in any order. */
export function searchLibrary({ typed, category, offline }: LibraryFilter): Found {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const all = libraryItems.filter(
    (item): boolean =>
      (!offline || worksOffline(item)) &&
      words.every((word): boolean => texts.get(item)?.includes(word) ?? false),
  );
  const items = category ? all.filter((item) => item.category === category) : all;
  return { items, elsewhere: all.length - items.length };
}
/** Its file came with Home, or Home draws it itself. */
export function worksOffline({ offline, placeable }: LibraryItem): boolean {
  return offline || placeable;
}
