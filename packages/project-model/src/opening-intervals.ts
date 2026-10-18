import type { ModelElement, Wall } from './element-schema';
import { localPoint, wallPoint, wallLength } from './spatial-geometry';
export interface DoorInterval {
  offset: number;
  width: number;
  height: number;
  id: string;
  sill?: number | undefined;
}
function alignedWall(
  room: ModelElement,
  a: { x: number; y: number },
  b: { x: number; y: number },
): Wall | undefined {
  if (Math.abs(a.y) < 0.01 && Math.abs(b.y) < 0.01) return 'north';
  if (Math.abs(a.y - room.depth) < 0.01 && Math.abs(b.y - room.depth) < 0.01)
    return 'south';
  if (Math.abs(a.x) < 0.01 && Math.abs(b.x) < 0.01) return 'west';
  if (Math.abs(a.x - room.width) < 0.01 && Math.abs(b.x - room.width) < 0.01)
    return 'east';
  return undefined;
}
export function doorInterval(
  door: ModelElement,
  room: ModelElement,
  all: ModelElement[],
): { wall: Wall; interval: DoorInterval } | undefined {
  const opening = door.opening;
  if (!opening) return undefined;
  const host = all.find((item): boolean => item.id === opening.roomId);
  if (!host || (host.levelId ?? 'G') !== (room.levelId ?? 'G')) return undefined;
  const [a, b] = [
    localPoint(room, wallPoint(host, opening.wall, opening.offset)),
    localPoint(room, wallPoint(host, opening.wall, opening.offset + door.width)),
  ] as const;
  const wall = alignedWall(room, a, b);
  if (!wall) return undefined;
  const offset = intervalOffset(wall, a, b);
  if (offset < -0.01 || offset + door.width > wallLength(room, wall) + 0.01)
    return undefined;
  return {
    wall,
    interval: {
      offset,
      width: door.width,
      height: opening.height,
      id: door.id,
      sill: opening.sill,
    },
  };
}
export function wallOpenings(
  room: ModelElement,
  wall: Wall,
  all: ModelElement[],
): DoorInterval[] {
  return all
    .flatMap((door): DoorInterval[] => {
      const match = doorInterval(door, room, all);
      return match?.wall === wall ? [match.interval] : [];
    })
    .sort((a, b): number => a.offset - b.offset);
}
export function accessWarnings(room: ModelElement, all: ModelElement[]): string[] {
  const doors = all.filter(
    (e): boolean =>
      e.kind === 'door' &&
      (e.opening?.roomId === room.id || e.opening?.destinationId === room.id),
  );
  const valid = doors.some((door): boolean => !!doorInterval(door, room, all));
  const disconnected = doors.filter((door): boolean =>
    Boolean(
      door.opening?.destinationId &&
      !doorInterval(
        door,
        all.find((e): boolean => e.id === door.opening?.destinationId) ?? room,
        all,
      ),
    ),
  );
  return [
    ...(valid ? [] : ['No doorway: add access on a room wall.']),
    ...disconnected.map(
      (door): string => `${door.id}: destination no longer meets this doorway.`,
    ),
  ];
}

function intervalOffset(
  wall: Wall,
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  return wall === 'north' || wall === 'south' ? Math.min(a.x, b.x) : Math.min(a.y, b.y);
}
