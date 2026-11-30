import type { ModelElement, Wall } from '../element-schema';
import type { WallQuantity } from '../wall-quantities';
import { isExplicitWall } from './geometry';
import { explicitWallParts, wallFaceFinishes } from './parts';
export function explicitQuantities(all: ModelElement[]): WallQuantity[] {
  return all.filter(isExplicitWall).map((w) => quantity(w, all));
}
function quantity(w: ModelElement, all: ModelElement[]): WallQuantity {
  const rooms = all.filter((e) => Object.values(e.wallBindings ?? {}).includes(w.id));
  const owner = rooms[0];
  const edge = Object.entries(owner?.wallBindings ?? {}).find(
    ([, id]) => id === w.id,
  )?.[0] as Wall | undefined;
  const faces = wallFaceFinishes(w, all);
  return {
    key: w.id,
    owner: ownerId(owner, w),
    peers: rooms.slice(1).map((e) => e.id),
    levelId: w.levelId ?? 'G',
    wall: edge ?? 'north',
    start: 0,
    length: w.width,
    height: w.height ?? 2.8,
    thickness: w.depth,
    netArea: explicitWallParts(w, all).reduce((sum, p) => sum + p.length * p.height, 0),
    interior: faces[0],
    exterior: rooms.length > 1 ? 'shared partition' : faces[1],
  };
}

function ownerId(owner: ModelElement | undefined, wall: ModelElement): string {
  return owner?.id ?? wall.id;
}
