import { Mesh, BoxGeometry } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { architecturalGlass } from './architectural-glass';
import { furniturePart } from './furniture-parts';
export function glassGuard(e: Element, group: Group): Group {
  const h = e.height ?? 1.1,
    longX = e.width >= e.depth;
  const span = Math.max(e.width, e.depth),
    count = Math.max(1, Math.ceil(span / 1.5));
  for (let n = 0; n < count; n += 1) addPanel(group, e, { n, count, h, longX });
  furniturePart(group, [e.width, 0.04, e.depth], [e.width / 2, h, e.depth / 2], 'metal');
  return group;
}
function addPanel(
  group: Group,
  e: Element,
  layout: { n: number; count: number; h: number; longX: boolean },
): void {
  const { n, count, h, longX } = layout,
    span = Math.max(e.width, e.depth) / count;
  const pane = new Mesh(
    new BoxGeometry(longX ? span - 0.02 : 0.014, h - 0.06, longX ? 0.014 : span - 0.02),
    architecturalGlass(),
  );
  pane.position.set(
    longX ? span * (n + 0.5) : e.width / 2,
    h / 2,
    longX ? e.depth / 2 : span * (n + 0.5),
  );
  pane.name = 'glass-guard-panel';
  group.add(pane);
}
