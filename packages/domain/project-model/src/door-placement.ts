import type { ModelElement, Wall } from './element-schema';
import {
  walls,
  wallLength,
  wallPoint,
  rotatePoint,
  containsPoint,
  resolveOpening,
} from './spatial-geometry';
import { wallOpenings } from './opening-intervals';
function freeOffset(
  room: ModelElement,
  wall: Wall,
  width: number,
  all: ModelElement[],
): number | undefined {
  const length = wallLength(room, wall);
  const openings = wallOpenings(room, wall, all);
  const candidates = [
    0.1,
    ...openings.map((opening): number => opening.offset + opening.width + 0.1),
  ];
  return candidates.find(
    (offset): boolean =>
      offset + width + 0.1 <= length &&
      openings.every(
        (o): boolean =>
          offset + width <= o.offset - 0.1 || offset >= o.offset + o.width + 0.1,
      ),
  );
}
/** The room on the other side of an opening; undefined when it leads outside. */
export function openingDestination(
  room: ModelElement,
  span: { wall: Wall; offset: number; width: number },
  all: ModelElement[],
): string | undefined {
  const center = wallPoint(room, span.wall, span.offset + span.width / 2);
  const normals = {
    north: { x: 0, y: -0.05 },
    south: { x: 0, y: 0.05 },
    east: { x: 0.05, y: 0 },
    west: { x: -0.05, y: 0 },
  };
  const delta = rotatePoint(normals[span.wall], room.rotation);
  const point = { x: center.x + delta.x, y: center.y + delta.y };
  return all.find(
    (e): boolean =>
      e.kind === 'room' &&
      e.id !== room.id &&
      (e.levelId ?? 'G') === (room.levelId ?? 'G') &&
      containsPoint(e, point),
  )?.id;
}
export function newDoor(
  room: ModelElement,
  id: string,
  all: ModelElement[],
): ModelElement | undefined {
  for (const wall of walls) {
    const width = Math.min(0.9, wallLength(room, wall) * 0.6);
    const offset = freeOffset(room, wall, width, all);
    if (offset === undefined) continue;
    return resolveOpening(
      {
        id,
        name: 'Doorway',
        kind: 'door',
        x: 0,
        y: 0,
        width,
        depth: 0.1,
        rotation: 0,
        material: 'stone',
        opening: {
          roomId: room.id,
          wall,
          offset,
          height: Math.min(2.1, (room.height ?? 2.8) - 0.1),
          hinge: 'left',
          swing: 'in',
          destinationId: openingDestination(room, { wall, offset, width }, all),
        },
      },
      [...all, room],
    );
  }
  return undefined;
}
