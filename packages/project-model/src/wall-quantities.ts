import { explicitQuantities } from './topology/quantities';
import type { ProjectFile } from './project-file';
import { physicalWalls } from './physical-walls';
import type { PhysicalWall } from './physical-walls';
import { wallParts } from './wall-parts';
export interface WallQuantity extends PhysicalWall {
  height: number;
  thickness: number;
  netArea: number;
  interior: string;
  exterior: string;
}
export function wallQuantities(file: ProjectFile): WallQuantity[] {
  return [
    ...physicalWalls(file.elements).flatMap((wall): WallQuantity[] =>
      quantity(wall, file),
    ),
    ...explicitQuantities(file.elements),
  ];
}
function quantity(wall: PhysicalWall, file: ProjectFile): WallQuantity[] {
  const owner = file.elements.find((e): boolean => e.id === wall.owner);
  if (!owner) return [];
  const peers = file.elements.filter((e): boolean => wall.peers.includes(e.id));
  const height = Math.max(
    owner.height ?? 2.8,
    ...peers.map((e): number => e.height ?? 2.8),
  );
  const netArea = wallParts({ ...owner, height }, wall.wall, file.elements).reduce(
    (sum, p): number =>
      sum +
      Math.max(
        0,
        Math.min(p.start + p.length, wall.start + wall.length) -
          Math.max(p.start, wall.start),
      ) *
        p.height,
    0,
  );
  return [
    {
      ...wall,
      height,
      thickness: Math.max(
        owner.finishes?.thickness ?? 0.12,
        ...peers.map((e): number => e.finishes?.thickness ?? 0.12),
      ),
      netArea,
      interior: owner.finishes?.interior ?? 'plaster',
      exterior: exteriorFinish(wall, owner.finishes?.exterior),
    },
  ];
}

function exteriorFinish(wall: PhysicalWall, finish: string | undefined): string {
  return wall.peers.length ? 'shared partition' : (finish ?? 'brick');
}
