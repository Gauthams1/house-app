import { libraryItems } from '../inventory/library-items';
import type { LibraryItem } from '../inventory/library-items';
/** Longest and shortest a drawing may be on its tile, in pixels. */
const LONGEST = 62;
const SHORTEST = 18;
/** Pixels for one metre in a category that holds both small and large things. */
const USUAL = 30;
const side = ({ asset }: LibraryItem): number => Math.max(asset.width, asset.depth);
/** Fits the largest of a category, unless that would leave the smallest unreadable. */
function scaleFor(items: LibraryItem[]): number {
  const sides = items.map(side);
  const fitsAll = LONGEST / Math.max(...sides);
  return Math.max(fitsAll, Math.min(USUAL, SHORTEST / Math.min(...sides)));
}
const placeable = libraryItems.filter((item) => item.placeable);
const scales = new Map(
  [...new Set(placeable.map((item) => item.category))].map((category) => [
    category,
    scaleFor(placeable.filter((item) => item.category === category)),
  ]),
);
/**
 * How long the drawing of an item is, in pixels. A category has one scale, so a stool
 * looks smaller than a bed. Only what would be a dot or leave its tile breaks it.
 */
export function pictureSize(item: LibraryItem): number {
  const length = side(item) * (scales.get(item.category) ?? USUAL);
  return Math.min(LONGEST, Math.max(SHORTEST, length));
}
