import type { Building } from './building-schema';
import type { ModelElement } from '../element-schema';
import { nextElementId } from './building-initialize';
import { roomPlacementPoints } from '../room-placement-points';
export function newBuildingRoom(
  building: Building,
  elements: ModelElement[],
  levelId: string,
): ModelElement {
  const f = building.footprint;
  const rooms = elements.filter(
    (e): boolean => e.kind === 'room' && (e.levelId ?? 'G') === levelId,
  );
  const positions = roomPlacementPoints(f, rooms);
  const point = positions.find(
    (p): boolean =>
      p.x + 3 <= f.x + f.width &&
      p.y + 3 <= f.y + f.depth &&
      rooms.every(
        (r): boolean =>
          p.x + 3 <= r.x ||
          r.x + r.width <= p.x ||
          p.y + 3 <= r.y ||
          r.y + r.depth <= p.y,
      ),
  );
  if (!point)
    throw new Error(
      'No free 3 × 3 m space inside the footprint. Resize or rearrange rooms first.',
    );
  return {
    id: nextElementId(elements, 'R'),
    name: 'New room',
    kind: 'room',
    ...point,
    width: 3,
    depth: 3,
    rotation: 0,
    material: 'stone',
    levelId,
    height: building.levels.find((l): boolean => l.id === levelId)?.height ?? 2.8,
  };
}
