import {
  BufferGeometry,
  ExtrudeGeometry,
  Mesh,
  MeshStandardMaterial,
  Shape,
} from 'three';
import type { Group } from 'three';
import type { Wall } from '@house/project-model';

const inward = { north: -Math.PI / 2, south: Math.PI / 2, east: Math.PI, west: 0 };

export function wallTrim(group: Group): void {
  for (const wall of group.children.filter(
    (child): child is Mesh => child instanceof Mesh && Boolean(child.userData['wall']),
  )) {
    wall.geometry.computeBoundingBox();
    const bounds = wall.geometry.boundingBox;
    if (!bounds || wall.position.y + bounds.min.y > 0.001) continue;
    const side = wall.userData['wallSide'] as Wall,
      horizontal = side === 'north' || side === 'south',
      length = 2 * (horizontal ? bounds.max.x : bounds.max.z),
      offset = horizontal ? bounds.max.z : bounds.max.x;
    const trim = makeTrim(length, Math.min(0.09, bounds.max.y * 2));
    trim.position.set(wall.position.x, 0, wall.position.z);
    trim.geometry.translate(offset, 0, 0).rotateY(inward[side]);
    trim.userData = { wall: true, wallSide: side };
    group.add(trim);
  }
}

// Tessellate once. Each wall owns its scaled copy for independent disposal.
const profileGeometry = trimProfile();
function trimProfile(): BufferGeometry {
  const profile = new Shape();
  profile.lineTo(0.014, 0);
  profile.lineTo(0.014, 0.8);
  profile.lineTo(0.011, 0.87);
  profile.lineTo(0.011, 0.96);
  profile.lineTo(0.008, 1);
  profile.lineTo(0, 1);
  const extruded = new ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false });
  return new BufferGeometry().copy(extruded).translate(0, 0, -0.5);
}

function makeTrim(length: number, height: number): Mesh {
  const trim = new Mesh(
    profileGeometry.clone().scale(1, height, length),
    new MeshStandardMaterial({ color: 0xddd8ca, roughness: 0.45 }),
  );
  trim.receiveShadow = true;
  return trim;
}
