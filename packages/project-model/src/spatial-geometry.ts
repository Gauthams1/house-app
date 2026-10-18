import type { Point } from './spatial-coordinates';
import { hostOpening } from './topology/geometry';
import type { ModelElement } from './element-schema';
export * from './spatial-coordinates';
import { localPoint, wallPoint } from './spatial-coordinates';
export function resolveOpening(
  door: ModelElement,
  elements: ModelElement[],
): ModelElement {
  const explicit = hostOpening(door, elements);
  if (explicit) return explicit;
  const opening = door.opening;
  const room = elements.find((item): boolean => item.id === opening?.roomId);
  if (!opening || !room) return door;
  const point = wallPoint(room, opening.wall, opening.offset);
  const rotation =
    room.rotation + (opening.wall === 'north' || opening.wall === 'south' ? -90 : 0);
  return { ...door, ...point, rotation };
}
export function containsPoint(room: ModelElement, point: Point): boolean {
  const local = localPoint(room, point);
  return local.x >= 0 && local.y >= 0 && local.x <= room.width && local.y <= room.depth;
}
export function roomAt(point: Point, elements: ModelElement[]): ModelElement | undefined {
  return elements.find(
    (item): boolean => item.kind === 'room' && containsPoint(item, point),
  );
}
