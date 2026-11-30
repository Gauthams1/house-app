import type { MeshStandardMaterial } from 'three';
import { surfaceMaterial } from './surface-material';
import type { Mesh, BufferGeometry } from 'three';
import type { Element } from '@house/editor-state';
import type { Wall } from '@house/project-model';
export function wallMaterials(room: Element, opposite?: string): MeshStandardMaterial[] {
  return [
    room.finishes?.interior ?? 'plaster',
    opposite ?? room.finishes?.exterior ?? 'brick',
  ].map(surfaceMaterial);
}
export function partitionWallFaces(mesh: Mesh, wall: Wall): void {
  const geometry = mesh.geometry;
  const index = geometry.getIndex();
  if (!index) return;
  const insideFace = { north: 4, south: 5, east: 1, west: 0 }[wall];
  const faces = [0, 1, 2, 3, 4, 5];
  const inside = faces.filter(
    (face): boolean => face === insideFace || face === 2 || face === 3,
  );
  const outside = faces.filter((face): boolean => !inside.includes(face));
  geometry.setIndex(
    [...inside, ...outside].flatMap((face): number[] =>
      Array.from({ length: 6 }, (_, n): number => index.getX(face * 6 + n)),
    ),
  );
  materialGroups(geometry);
}

function materialGroups(geometry: BufferGeometry): void {
  geometry.clearGroups();
  geometry.addGroup(0, 18, 0);
  geometry.addGroup(18, 18, 1);
}
