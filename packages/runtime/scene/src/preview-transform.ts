import { requestShadowRefresh } from './shadow-refresh';
import { previewProxy, refreshProxyBounds } from './proxy-transform';
import { changedElements, resolveOpening } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { SceneContext } from './scene-types';
export function previewTransform(ctx: SceneContext, elements: Element[]): void {
  for (const e of elements) {
    const resolved = resolveOpening(e, elements);
    const group = ctx.model.getObjectByName(e.id);
    group?.position.set(resolved.x, Number(group.userData['elevation'] ?? 0), resolved.y);
    previewProxy(ctx.model, resolved, Number(group?.userData['elevation'] ?? 0));
    if (group) group.rotation.y = (-resolved.rotation * Math.PI) / 180;
  }
  refreshProxyBounds(ctx.model);
  requestShadowRefresh(ctx.model);
}
export function previewElement(
  ctx: SceneContext,
  before: Element[],
  next: Element,
): void {
  previewTransform(ctx, changedElements(before, next));
}
