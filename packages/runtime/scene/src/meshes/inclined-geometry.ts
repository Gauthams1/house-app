import { BoxGeometry } from 'three';
import { metreBoxUV } from '../surfaces/surface-uv';
export function inclinedGeometry(
  width: number,
  depth: number,
  rise: number,
  thickness = 0.18,
): BoxGeometry {
  const geometry = new BoxGeometry(width, thickness, depth);
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i += 1) {
    const z = positions.getZ(i) + depth / 2;
    positions.setXYZ(
      i,
      positions.getX(i) + width / 2,
      positions.getY(i) - thickness / 2 + (rise * z) / depth,
      z,
    );
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  metreBoxUV(geometry);
  return geometry;
}
