import { wallUV } from './wall-uv';
import type { Building } from '@house/project-model';
import { wallTrim } from './wall-trim';
import { slabMesh } from './slab-mesh';
import { MeshStandardMaterial } from 'three';
import { surfaceMaterial } from '../surfaces/surface-material';
import { metreFloorUV } from '../surfaces/surface-uv';
import type { Group, Mesh } from 'three';
import { ownedWallParts } from './owned-wall-parts';
import { wallMaterials, partitionWallFaces } from '../surfaces/wall-materials';
import type { WallPart } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
function wallMesh(room: Element, part: WallPart, color: number): Mesh {
  const horizontal = part.wall === 'north' || part.wall === 'south';
  const axis = part.start + part.length / 2;
  const x = horizontal ? axis : part.wall === 'east' ? room.width : 0;
  const z = horizontal ? (part.wall === 'south' ? room.depth : 0) : axis;
  const thickness = wallThickness(room, part);
  const mesh = box(
    horizontal
      ? [part.length, part.height, thickness]
      : [thickness, part.height, part.length],
    [x, part.bottom + part.height / 2, z],
    color,
  );
  prepareWall(mesh);
  mesh.userData['wallSide'] = part.wall;
  applyWallFinish(mesh, room, part);
  return mesh;
}
function floorTexture(floor: Mesh, room: Element, repeat: number): void {
  if (!(floor.material instanceof MeshStandardMaterial)) return;
  floor.material.dispose();
  floor.material = surfaceMaterial(room.material);
  metreFloorUV(floor.geometry, repeat);
}
export function roomMesh(
  room: Element,
  all: Element[],
  selected: boolean,
  options: number | { repeat: number; building?: Building | undefined } = 1,
): Group {
  const group = elementGroup(room);
  const appearance =
    typeof options === 'number' ? { repeat: options, building: undefined } : options;
  const floor = slabMesh(room, all, selected, appearance.building);
  floorTexture(floor, room, appearance.repeat);
  if (selected && floor.material instanceof MeshStandardMaterial)
    floor.material.color.setHex(0x93b18a);
  floor.receiveShadow = true;
  group.add(floor);
  for (const part of ownedWallParts(room, all))
    group.add(wallMesh(room, part, selected ? 0x829c80 : 0xb7b6af));
  wallTrim(group);
  return group;
}

function applyWallFinish(mesh: Mesh, room: Element, part: WallPart): void {
  if (!room.finishes && !room.levelId) return;
  if (mesh.material instanceof MeshStandardMaterial) mesh.material.dispose();
  mesh.material = wallMaterials(room, part.oppositeFinish);
  partitionWallFaces(mesh, part.wall);
}

function wallThickness(room: Element, part: WallPart): number {
  return part.thickness ?? room.finishes?.thickness ?? 0.12;
}

function prepareWall(mesh: Mesh): void {
  wallUV(mesh);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData['wall'] = true;
}
