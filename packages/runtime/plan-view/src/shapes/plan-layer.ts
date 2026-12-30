import type { Element, ElementKind } from '@house/editor-state';
import { objectHeight } from '../geometry/object-height';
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
  return isPlant(e) && objectHeight(e) > 2.5;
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
/** Sorts elements into layers and keeps their order inside each. */
export function planLayers(elements: Element[]): Record<PlanLayer, Element[]> {
  const sorted = Object.fromEntries(layers.map((l) => [l, [] as Element[]])) as Record<
    PlanLayer,
    Element[]
  >;
  for (const e of elements) sorted[layerOf(e)].push(e);
  return sorted;
}
