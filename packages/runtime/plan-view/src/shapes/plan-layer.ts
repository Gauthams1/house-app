import type { Element, ElementKind } from '@house/editor-state';
import { CUT_HEIGHT } from '../geometry/wall-runs';
import { isPlant } from '../symbols/symbol-kind';
/** Back to front. Walls are drawn between `overhead` and `opening`. */
const layers = [
  'ground',
  'planting',
  'floor',
  'circulation',
  'object',
  'overhead',
  'opening',
  'structure',
] as const;
export type PlanLayer = (typeof layers)[number];
export type CutState = 'below' | 'cut' | 'above';
/** Where a component sits relative to the height the plan is cut at. */
export function cutState(e: Element): CutState {
  const bottom = e.architecture?.offset ?? 0;
  if (bottom >= CUT_HEIGHT) return 'above';
  return bottom + (e.height ?? 0) > CUT_HEIGHT ? 'cut' : 'below';
}
/** Thin slabs, paths and lawns are surfaces; taller low things are guards or walls. */
export function isSurface(e: Element): boolean {
  return cutState(e) === 'below' && (e.height ?? 0) < 0.4;
}
/** A crown spreads over the roof, so it goes under the floors. Pot plants stand on them. */
function isTree(e: Element): boolean {
  return (e.height ?? 0) > 2.5 && isPlant(e);
}
const layerByKind: Record<ElementKind, (e: Element) => PlanLayer> = {
  room: () => 'floor',
  stair: () => 'circulation',
  ramp: () => 'circulation',
  void: () => 'circulation',
  furniture: (e) => (isTree(e) ? 'planting' : 'object'),
  door: () => 'opening',
  window: () => 'opening',
  component: (e) => {
    if (e.architecture?.type === 'planting') return 'planting';
    if (cutState(e) === 'above') return 'overhead';
    return isSurface(e) ? 'ground' : 'structure';
  },
};
export function layerOf(e: Element): PlanLayer {
  return layerByKind[e.kind](e);
}
export interface PlanStack {
  belowWalls: Element[];
  aboveWalls: Element[];
}
/** Drawing order: ground, rooms, objects and roof lines under the walls; openings over them. */
export function planStack(elements: Element[]): PlanStack {
  const ranked = elements.map((e) => ({ e, rank: layers.indexOf(layerOf(e)) }));
  ranked.sort((a, b): number => a.rank - b.rank);
  const walls = layers.indexOf('opening');
  return {
    belowWalls: ranked.filter((r) => r.rank < walls).map((r) => r.e),
    aboveWalls: ranked.filter((r) => r.rank >= walls).map((r) => r.e),
  };
}
