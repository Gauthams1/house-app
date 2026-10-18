import { Raycaster, Vector2, Vector3, Plane } from 'three';
import type { SceneContext } from './scene-types';
export function pointerRay(ctx: SceneContext, event: PointerEvent): Raycaster {
  const rect = ctx.renderer.domElement.getBoundingClientRect();
  const pointer = new Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    (-(event.clientY - rect.top) / rect.height) * 2 + 1,
  );
  const ray = new Raycaster();
  ray.setFromCamera(pointer, ctx.camera);
  return ray;
}
export function groundPoint(
  ctx: SceneContext,
  event: PointerEvent,
  elevation = 0,
): { x: number; y: number } | undefined {
  const target = pointerRay(ctx, event).ray.intersectPlane(
    new Plane(new Vector3(0, 1, 0), -elevation),
    new Vector3(),
  );
  return target ? { x: target.x, y: target.z } : undefined;
}
export function pickedId(ctx: SceneContext, event: PointerEvent): string | undefined {
  const hits = pointerRay(ctx, event).intersectObject(ctx.model, true);
  const hit = hits[0];
  const ids: unknown = hit?.object.userData['ids'];
  const id: unknown =
    Array.isArray(ids) && hit?.instanceId !== undefined
      ? ids[hit.instanceId]
      : hit?.object.userData['elementId'];
  return typeof id === 'string' ? id : undefined;
}
