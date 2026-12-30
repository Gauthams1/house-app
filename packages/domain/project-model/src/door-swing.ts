import type { Opening } from './element-schema';
export function swingDirection(opening: Opening | undefined): number {
  const wall = opening?.wall ?? 'west';
  const inward = wall === 'north' || wall === 'east' ? -1 : 1;
  return opening?.swing === 'out' ? -inward : inward;
}
