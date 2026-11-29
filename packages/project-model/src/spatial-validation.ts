import type { Opening } from './element-schema';
import type { ModelElement } from './element-schema';
import { wallLength, walls } from './spatial-geometry';
import { wallOpenings } from './opening-intervals';
import { traitsOf } from './element-schema';
function invalidOpening(door: ModelElement, all: ModelElement[]): boolean {
  const opening = door.opening;
  if (!opening) return false;
  if (door.kind !== 'door' && door.kind !== 'window') return true;
  const host = all.find((e): boolean => e.id === opening.roomId && e.kind === 'room');
  return (
    !host ||
    opening.offset + door.width > wallLength(host, opening.wall) + 1e-6 ||
    opening.height + (opening.sill ?? 0) >= (host.height ?? 2.8) ||
    invalidDestination(opening, host, all)
  );
}
function overlappingDoors(room: ModelElement, all: ModelElement[]): boolean {
  return walls.some((wall): boolean => {
    const intervals = wallOpenings(room, wall, all);
    return intervals.some(
      (item, index): boolean =>
        index > 0 &&
        item.offset <
          (intervals[index - 1]?.offset ?? 0) + (intervals[index - 1]?.width ?? 0) - 1e-6,
    );
  });
}
export function validRelations(all: ModelElement[]): boolean {
  return all.every(
    (e): boolean =>
      (e.kind !== 'window' || !!e.opening) &&
      !invalidOpening(e, all) &&
      (!e.roomId ||
        (traitsOf(e).roomHosted &&
          all.some((room): boolean => room.id === e.roomId && room.kind === 'room'))) &&
      (e.kind !== 'room' || !overlappingDoors(e, all)),
  );
}

function invalidDestination(
  opening: Opening,
  host: ModelElement,
  all: ModelElement[],
): boolean {
  return Boolean(
    opening.destinationId &&
    (opening.destinationId === host.id ||
      !all.some(
        (e): boolean =>
          e.id === opening.destinationId &&
          e.kind === 'room' &&
          (e.levelId ?? 'G') === (host.levelId ?? 'G'),
      )),
  );
}
