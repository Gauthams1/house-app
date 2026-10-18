import type { ModelElement } from './element-schema';
import { containsPoint, worldPoint } from './spatial-geometry';
export function circulationNeighbors(id: string, all: ModelElement[]): string[] {
  return all.flatMap((element): string[] => {
    const link = element.circulation;
    if (!link) return [];
    const source = landingRoom(element, all, false);
    const target = landingRoom(element, all, true);
    if (!source || !target) return [];
    if (source.id === id) return [target.id];
    return target.id === id ? [source.id] : [];
  });
}
function landingRoom(
  element: ModelElement,
  all: ModelElement[],
  arrival: boolean,
): ModelElement | undefined {
  const link = element.circulation;
  const level = arrival ? link?.to : link?.from;
  const point = worldPoint(element, {
    x: element.width / 2,
    y: arrival ? element.depth + (link?.landing ?? 0) / 2 : 0,
  });
  return all.find(
    (room): boolean =>
      room.kind === 'room' && room.levelId === level && containsPoint(room, point),
  );
}
