import { wallUV } from './wall-uv';
import { MeshStandardMaterial } from 'three';
import type { Group, Mesh } from 'three';
import { explicitWallParts, wallFaceFinishes } from '@house/project-model';
import type { Wall, WallPart } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';

import { surfaceMaterial } from '../surfaces/surface-material';
export function explicitWallMesh(wall: Element, all: Element[]): Group {
  const group = elementGroup(wall);
  const faces = wallFaceFinishes(wall, all);
  const side = outerSide(wall, all);
  for (const part of explicitWallParts(wall, all)) {
    const mesh = segment(wall, part, faces);
    if (side) mesh.userData['wallSide'] = side;
    group.add(mesh);
  }
  return group;
}
/** The side that looks away from the room this wall belongs to. */
function outerSide(wall: Element, all: Element[]): Wall | undefined {
  const bound = (sides: Wall[]): boolean =>
    all.some((e) => sides.some((side) => e.wallBindings?.[side] === wall.id));
  if (bound(['north', 'east'])) return 'north';
  return bound(['south', 'west']) ? 'south' : undefined;
}
function segment(wall: Element, p: WallPart, faces: [string, string]): Mesh {
  const mesh = box(
    [p.length, p.height, wall.depth],
    [p.start + p.length / 2, p.bottom + p.height / 2, 0],
    0xffffff,
  );
  if (mesh.material instanceof MeshStandardMaterial) mesh.material.dispose();
  mesh.material = [
    wall.material,
    wall.material,
    wall.material,
    wall.material,
    ...faces,
  ].map(surfaceMaterial);
  wallUV(mesh);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData['wall'] = true;
  return mesh;
}
