import type { Element } from '@house/editor-state';
import { BoxGeometry } from 'three';
import type { FurnitureParts, Triple } from './furniture-parts';

export function builtinBed(parts: FurnitureParts, e: Element): void {
  const w = e.width,
    d = e.depth,
    h = e.height ?? 0.6;
  parts.box('recess', [w * 0.85, h * 0.14, d * 0.86], [0, h * 0.07, 0]);
  parts.box('oak', [w, h * 0.28, d], [0, h * 0.28, 0], 0.012);
  parts.box('linen', [w * 0.95, h * 0.41, d * 0.93], [0, h * 0.62, d * 0.025], 0.058);
  parts.box('flax', [w * 0.985, h * 0.16, d * 0.68], [0, h * 0.9, d * 0.155], 0.045);
  parts.box('linen', [w * 0.986, h * 0.06, d * 0.105], [0, h * 0.998, -d * 0.13], 0.018);
  parts.box('sage', [w, h * 0.05, d * 0.2], [0, h, d * 0.32], 0.014);
  headboard(parts, [w, h, d]);
  for (const side of [-1, 1])
    parts.add('linen', pillow([w * 0.426, h * 0.255, d * 0.224], side), [
      side * w * 0.235,
      h * 0.939,
      -d * 0.303,
    ]);
}

function headboard(parts: FurnitureParts, [w, h, d]: Triple): void {
  parts.box('oak', [w, h * 1.14, d * 0.04], [0, h * 0.99, -d * 0.48], 0.015);
  for (let i = 0; i < 6; i++) {
    parts.box(
      'flax',
      [w * 0.156, h * 1.03, d * 0.038],
      [w * 0.16 * (i - 2.5), h, -d * 0.445],
      0.035,
    );
  }
}

// Pinch the perimeter into a seam and crown the centre instead of scaling a block.
function pillow([w, h, d]: Triple, side: number): BoxGeometry {
  const geometry = new BoxGeometry(1, 1, 1, 8, 2, 6);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const loft = 0.13 + 0.87 * (1 - 4 * x * x) * (1 - 4 * z * z);
    position.setXYZ(
      i,
      x * w * (1 - 0.24 * z * z),
      y * h * loft,
      z * d * (1 - 0.16 * x * x),
    );
  }
  geometry.computeVertexNormals();
  return geometry.rotateX(0.12).rotateY(side * 0.044);
}
