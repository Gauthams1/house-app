import { BoxGeometry, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { BufferGeometry, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surfaceMaterial } from '../surfaces/surface-material';
import { metreBoxUV } from '../surfaces/surface-uv';

export type Triple = [number, number, number];
const finishes = {
  oak: 'MAT-008',
  marble: 'MAT-004',
};
const colors = {
  bronze: { color: 0xb68c59, metalness: 0.72, roughness: 0.32 },
  ceramic: { color: 0xf6f3ed, roughness: 0.19 },
  recess: { color: 0x40352c, roughness: 0.69 },
  flax: { color: 0xc8b59a },
  linen: { color: 0xf6efdf },
  sage: { color: 0x809383 },
};
type Finish = keyof typeof finishes | keyof typeof colors;
function material(finish: Finish): MeshStandardMaterial {
  if (finish === 'oak' || finish === 'marble') return surfaceMaterial(finishes[finish]);
  return new MeshStandardMaterial({ roughness: 0.91, ...colors[finish] });
}

// An indexed 4x4 grid per face gives rounded edges without duplicating triangle vertices.
function bevel(size: Triple, radius: number, offset: Triple): BoxGeometry {
  const geometry = new BoxGeometry(1, 1, 1, 3, 3, 3),
    position = geometry.getAttribute('position'),
    extent = new Vector3(...size).multiplyScalar(0.5).subScalar(radius);

  const origin = new Vector3(...offset),
    direction = new Vector3(),
    corner = new Vector3();
  for (let i = 0; i < position.count; i++) {
    corner.fromBufferAttribute(position, i);
    direction.copy(corner).multiplyScalar(2).round().normalize();

    corner
      .set(Math.sign(corner.x), Math.sign(corner.y), Math.sign(corner.z))
      .multiply(extent)
      .addScaledVector(direction, radius);
    position.setXYZ(i, corner.x, corner.y, corner.z);
    project(geometry, i, corner.add(origin), direction);
  }
  return geometry;
}

// Use the original face to project consistent timber grain through the bevel.
function project(
  geometry: BoxGeometry,
  i: number,
  point: Vector3,
  direction: Vector3,
): void {
  const normal = geometry.getAttribute('normal');
  geometry
    .getAttribute('uv')
    .setXY(i, normal.getX(i) ? point.z : point.x, normal.getY(i) ? point.z : point.y);
  normal.setXYZ(i, direction.x, direction.y, direction.z);
}

// Batch only within a single selectable item so disposal and updates stay local.
export class FurnitureParts {
  private readonly batches = new Map<Finish, BufferGeometry[]>();
  add(finish: Finish, geometry: BufferGeometry, position: Triple): void {
    const batch = this.batches.get(finish) ?? [];
    batch.push(geometry.translate(...position));
    this.batches.set(finish, batch);
  }
  box(finish: Finish, size: Triple, position: Triple, radius = 0): void {
    const geometry = radius
      ? bevel(size, Math.min(radius, Math.min(...size) * 0.45), position)
      : new BoxGeometry(...size);
    this.add(finish, geometry, position);
    if (!radius && (finish === 'oak' || finish === 'marble')) metreBoxUV(geometry);
  }
  build(group: Group): void {
    for (const [finish, parts] of this.batches) {
      const geometry = parts.length === 1 ? parts[0] : mergeGeometries(parts);
      if (!geometry) throw new Error('Incompatible furniture geometry');
      const mesh = new Mesh(geometry, material(finish));
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  }
}

// Standalone trim such as the continuous cap on a glass guard.
export function furniturePart(
  group: Group,
  size: Triple,
  position: Triple,
  finish: 'metal',
): void {
  const mesh = new Mesh(
    bevel(size, Math.min(0.025, Math.min(...size) / 5), position),
    surfaceMaterial(finish),
  );
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}
