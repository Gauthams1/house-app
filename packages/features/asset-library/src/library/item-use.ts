import type { LibraryItem } from '../inventory/library-items';
/** What you can do with an item in a project. */
export type ItemUse = 'place' | 'apply' | 'sky' | 'part' | 'missing';
export function itemUse({ placeable, offline, asset }: LibraryItem): ItemUse {
  if (placeable) return 'place';
  if (asset.texture) return 'apply';
  if (asset.kind !== 'environment') return 'part';
  return offline ? 'sky' : 'missing';
}
const columns = 3;
const steps: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: columns,
  ArrowUp: -columns,
};
/** Where a key leads in three columns of items, or undefined when it leads nowhere. */
export function nextItem(key: string, from: number, count: number): number | undefined {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step = steps[key];
  if (step === undefined) return undefined;
  const to = from + step;
  return to >= 0 && to < count ? to : undefined;
}
