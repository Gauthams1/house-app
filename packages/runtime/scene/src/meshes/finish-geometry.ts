import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Mesh } from 'three';
import { metreBoxUV } from '../surfaces/surface-uv';
export function bevelComponent(mesh: Mesh, size: [number, number, number]): void {
  mesh.geometry.dispose();
  mesh.geometry = new RoundedBoxGeometry(
    ...size,
    1,
    Math.min(0.018, ...size.map((n) => n / 6)),
  );
  metreBoxUV(mesh.geometry);
}
