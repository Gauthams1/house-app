import { MeshStandardMaterial } from 'three';
import type { Group, Mesh } from 'three';
import { explicitWallParts, wallFaceFinishes } from '@house/project-model';
import type { WallPart } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
import { metreBoxUV } from '../surfaces/surface-uv';
import { surfaceMaterial } from '../surfaces/surface-material';
export function explicitWallMesh(
  wall: Element,
  all: Element[],
  selected: boolean,
): Group {
  const group = elementGroup(wall);
  const faces = wallFaceFinishes(wall, all);
  for (const part of explicitWallParts(wall, all))
    group.add(segment(wall, part, { faces, selected }));
  return group;
}
function segment(
  wall: Element,
  p: WallPart,
  appearance: { faces: [string, string]; selected: boolean },
): Mesh {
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
    ...appearance.faces,
  ].map((id) => {
    const m = surfaceMaterial(id);
    if (appearance.selected) m.color.setHex(0x93b18a);
    return m;
  });
  metreBoxUV(mesh.geometry);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData['wall'] = true;
  return mesh;
}
