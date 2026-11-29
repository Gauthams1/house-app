import type { Element, ElementKind } from '@house/editor-state';
const rankByKind: Record<ElementKind, number> = {
  component: 0,
  room: 1,
  furniture: 2,
  door: 2,
  window: 2,
  stair: 2,
  ramp: 2,
  void: 4,
};
export function planOrder(elements: Element[]): Element[] {
  return [...elements].sort((a, b): number => rankByKind[a.kind] - rankByKind[b.kind]);
}
