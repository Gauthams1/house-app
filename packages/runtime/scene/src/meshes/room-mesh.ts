import { wallUV } from './wall-uv';
import type { Building } from '@house/project-model';
import { wallTrim } from './wall-trim';
import { slabMesh } from './slab-mesh';
import { MeshStandardMaterial } from 'three';
import { surfaceMaterial } from '../surfaces/surface-material';
import { metreFloorUV } from '../surfaces/surface-uv';
import type { Group, Mesh } from 'three';
import { builtWallParts } from './owned-wall-parts';
import { wallMaterials, partitionWallFaces } from '../surfaces/wall-materials';
import type { WallPart } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
function wallMesh(room: Element, part: WallPart): Mesh {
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
    0xb7b6af,
  );
  prepareWall(mesh, part);
  applyWallFinish(mesh, room, part);
  return mesh;
}
/** From outside, the edge of a floor looks like the wall around it. */
function floorFinish(floor: Mesh, room: Element, repeat: number): void {
  floor.userData['roomHeight'] = room.height ?? 2.8;
  if (!(floor.material instanceof MeshStandardMaterial)) return;
  floor.material.dispose();
  const surface = surfaceMaterial(room.material);
  const front = room.finishes?.exterior ?? 'glass';
  floor.material = front === 'glass' ? surface : [surface, surfaceMaterial(front)];
  metreFloorUV(floor.geometry, repeat);
}
export function roomMesh(
  room: Element,
  all: Element[],
  options: number | { repeat: number; building?: Building | undefined } = 1,
): Group {
  const group = elementGroup(room);
  const appearance =
    typeof options === 'number' ? { repeat: options, building: undefined } : options;
  const floor = slabMesh(room, all, appearance.building);
  floorFinish(floor, room, appearance.repeat);
  floor.receiveShadow = true;
  group.add(floor);
  for (const part of builtWallParts(room, all)) group.add(wallMesh(room, part));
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

function prepareWall(mesh: Mesh, { wall, oppositeFinish }: WallPart): void {
  wallUV(mesh);
  mesh.castShadow = mesh.receiveShadow = true;
  // A wall between two rooms has a finish on its other side.
  const shared = oppositeFinish !== undefined;
  Object.assign(mesh.userData, { wall: true, wallSide: wall, shared });
}
