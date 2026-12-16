import type { Mesh } from 'three';

// Anchor each face to the room or explicit wall, so openings never reset the pattern.
export function wallUV(mesh: Mesh): void {
  const p = mesh.geometry.getAttribute('position'),
    n = mesh.geometry.getAttribute('normal'),
    uv = mesh.geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const x = p.getX(i) + mesh.position.x,
      y = p.getY(i) + mesh.position.y,
      z = p.getZ(i) + mesh.position.z;
    uv.setXY(i, n.getX(i) ? z : x, n.getY(i) ? z : y);
  }
  uv.needsUpdate = true;
}
