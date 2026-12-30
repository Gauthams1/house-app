import { Box3, Plane, Raycaster, Vector2, Vector3 } from 'three';
import type { Group, Intersection, Object3D } from 'three';
import type { SceneContext } from './scene-types';
import { modelVersion } from './redraw';
export interface Hit {
  id: string;
  point: Vector3;
}
type Position = Pick<PointerEvent, 'clientX' | 'clientY'>;
type View = Pick<SceneContext, 'renderer' | 'camera' | 'model'>;
const boxes = new WeakMap<Group, { version: number; boxes: [Object3D, Box3][] }>();
const caster = new Raycaster();
function aim(ctx: View, event: Position): Raycaster {
  const rect = ctx.renderer.domElement.getBoundingClientRect();
  const pointer = new Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    (-(event.clientY - rect.top) / rect.height) * 2 + 1,
  );
  caster.setFromCamera(pointer, ctx.camera);
  return caster;
}
/** Where the pointer meets the level plane at this height. */
export function levelPoint(
  ctx: View,
  event: Position,
  height: number,
): { x: number; y: number } | undefined {
  const plane = new Plane(new Vector3(0, 1, 0), -height);
  const target = aim(ctx, event).ray.intersectPlane(plane, new Vector3());
  return target ? { x: target.x, y: target.z } : undefined;
}
/** The nearest element under the pointer, as far as the view shows it. */
export function pick(ctx: View, event: Position): Hit | undefined {
  const { ray } = aim(ctx, event);
  const nearest = boxesOf(ctx.model)
    .map(([group, box]) => ({ group, at: distanceTo(box, ray) }))
    .filter(({ at }) => at < Infinity)
    .sort((a, b) => a.at - b.at);
  let best: Intersection | undefined;
  for (const { group, at } of nearest) {
    const reach = best?.distance ?? Infinity;
    if (at > reach) break;
    const hit = firstShown(group, ctx.model);
    if (hit && hit.distance < reach) best = hit;
  }
  return best && hitOf(best);
}
function hitOf(found: Intersection): Hit | undefined {
  const id = elementId(found);
  return id ? { id, point: found.point } : undefined;
}
function firstShown(group: Object3D, model: Group): Intersection | undefined {
  return caster.intersectObject(group, true).find((found) => shown(found, model));
}
function distanceTo(box: Box3, ray: Raycaster['ray']): number {
  if (box.containsPoint(ray.origin)) return 0;
  const point = ray.intersectBox(box, new Vector3());
  return point ? point.distanceTo(ray.origin) : Infinity;
}
/** Boxes are measured again only after something in the model changed. */
function boxesOf(model: Group): [Object3D, Box3][] {
  const version = modelVersion(model);
  const known = boxes.get(model);
  if (known?.version === version) return known.boxes;
  model.updateMatrixWorld();
  const measured = model.children
    .filter((group) => group.visible && group.userData['passing'] !== true)
    .map((group): [Object3D, Box3] => [group, new Box3().setFromObject(group)]);
  boxes.set(model, { version, boxes: measured });
  return measured;
}
/** Leaves out what is hidden, cut away or seen through. */
function shown({ object, point }: Intersection, model: Group): boolean {
  const cut = model.userData['plane'] as Plane | undefined;
  if (cut && cut.distanceToPoint(point) < 0) return false;
  if (model.userData['view'] === 'cutaway' && object.userData['wall']) return false;
  for (let at: Object3D | null = object; at && at !== model; at = at.parent)
    if (!at.visible) return false;
  return true;
}
function elementId({ object, instanceId }: Intersection): string | undefined {
  const ids = object.userData['ids'] as string[] | undefined;
  if (ids && instanceId !== undefined) return ids[instanceId];
  return object.userData['elementId'] as string | undefined;
}
