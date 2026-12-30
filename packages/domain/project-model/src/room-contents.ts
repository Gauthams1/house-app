import type { ModelElement } from './element-schema';
import { containsPoint, worldPoint } from './spatial-geometry';
import type { Point } from './spatial-geometry';
/** Middle of the footprint. Furniture is placed by its centre, everything else by a corner. */
export function elementCentre(e: ModelElement): Point {
  return e.kind === 'furniture'
    ? { x: e.x, y: e.y }
    : worldPoint(e, { x: e.width / 2, y: e.depth / 2 });
}
/** Every id that ties an element to a room, the strongest first. */
function hostIds(e: ModelElement): (string | undefined)[] {
  return [e.opening?.roomId, e.opening?.destinationId, e.roomId, e.attachment?.hostId];
}
/**
 * The room an element belongs to, out of the rooms of its own floor: the room that hosts
 * it, otherwise the room it stands in. A building part belongs only to a room that hosts it.
 */
export function roomOf(e: ModelElement, rooms: ModelElement[]): ModelElement | undefined {
  if (e.kind === 'room') return undefined;
  for (const id of hostIds(e)) {
    const host = rooms.find((room): boolean => room.id === id && room.kind === 'room');
    if (host) return host;
  }
  if (e.kind === 'component') return undefined;
  const centre = elementCentre(e);
  return rooms.find(
    (room): boolean => room.kind === 'room' && containsPoint(room, centre),
  );
}
