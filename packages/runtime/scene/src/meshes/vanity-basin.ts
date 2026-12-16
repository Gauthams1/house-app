import { CylinderGeometry, LatheGeometry, Vector2 } from 'three';
import type { FurnitureParts, Triple } from './furniture-parts';

function bowl(): LatheGeometry {
  return new LatheGeometry(
    [
      new Vector2(0, 0),
      new Vector2(0.66, 0),
      new Vector2(0.83, 0.1),
      new Vector2(0.97, 0.58),
      new Vector2(1, 0.96),
      new Vector2(0.985, 1),
      new Vector2(0.94, 1),
      new Vector2(0.92, 0.96),
      new Vector2(0.86, 0.6),
      new Vector2(0.72, 0.32),
      new Vector2(0.48, 0.22),
      new Vector2(0, 0.18),
    ],
    32,
  );
}

export function basin(parts: FurnitureParts, [w, h, d]: Triple): void {
  const depth = Math.min(d, 0.62),
    width = Math.min(w * 0.34, 0.31),
    lift = Math.min(h * 0.15, 0.135);
  const vessel = bowl();
  vessel.scale(width, lift, depth * 0.345);
  parts.add('ceramic', vessel, [0, h, depth * 0.06]);
  const radius = Math.min(width * 0.08, depth * 0.034);
  parts.add(
    'bronze',
    new CylinderGeometry(radius * 1.24, radius * 1.24, lift * 0.05, 20),
    [0, h + lift * 0.2, depth * 0.06],
  );
  parts.add('bronze', new CylinderGeometry(radius, radius, lift * 1.89, 20), [
    0,
    h + lift * 0.945,
    -depth * 0.385,
  ]);
  parts.box(
    'bronze',
    [radius * 1.66, lift * 0.16, depth * 0.365],
    [0, h + lift * 1.695, -depth * 0.21],
    0.008,
  );
  parts.box(
    'bronze',
    [radius * 1.25, lift * 0.065, depth * 0.156],
    [0, h + lift * 1.918, -depth * 0.329],
    0.004,
  );
}
