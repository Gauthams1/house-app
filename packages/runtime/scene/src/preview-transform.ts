import { modelChanged } from './redraw';
import { previewProxy, refreshProxyBounds } from './proxy-transform';
import { changedElements, resolveOpening } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { SceneContext } from './scene-types';
/** Shows elements where they would stand. The project does not change. */
export function previewTransform(ctx: SceneContext, elements: Element[]): void {
  for (const e of elements) {
    const resolved = resolveOpening(e, elements);
    const group = ctx.model.getObjectByName(e.id);
    const elevation = Number(group?.userData['elevation'] ?? 0);
    group?.position.set(resolved.x, elevation, resolved.y);
    previewProxy(ctx.model, resolved, elevation);
    if (group) group.rotation.y = (-resolved.rotation * Math.PI) / 180;
  }
  refreshProxyBounds(ctx.model);
  modelChanged(ctx.model);
}
export function previewElement(
  ctx: SceneContext,
  before: Element[],
  next: Element,
): void {
  previewTransform(ctx, changedElements(before, next));
}
