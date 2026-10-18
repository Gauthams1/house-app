import type { BufferGeometry } from 'three';
export function metreBoxUV(geometry: BufferGeometry, tile = 1): void {
  const position = geometry.getAttribute('position'),
    normal = geometry.getAttribute('normal');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i += 1) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const vertical = Math.abs(normal.getY(i)) < 0.5;
    uv.setXY(
      i,
      (Math.abs(normal.getX(i)) > 0.5 ? z : x) / tile,
      (vertical ? y : z) / tile,
    );
  }
  uv.needsUpdate = true;
}
export function metreFloorUV(geometry: BufferGeometry, tile: number): void {
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  uv.needsUpdate = true;
}
