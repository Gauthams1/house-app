import type { BufferGeometry } from 'three';

// Decoded catalog meshes stay immutable. Transforms live on each placement.
const owners = new WeakMap<BufferGeometry, number>();

export function retainGeometry(geometry: BufferGeometry): void {
  owners.set(geometry, (owners.get(geometry) ?? 0) + 1);
}

export function releaseGeometry(geometry: BufferGeometry): void {
  const count = owners.get(geometry) ?? 1;
  if (count > 1) {
    owners.set(geometry, count - 1);
    return;
  }
  owners.delete(geometry);
  geometry.dispose();
}
