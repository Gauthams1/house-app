import type { Building } from './building-schema';
import type { ModelElement } from '../element-schema';
import { worldPoint } from '../spatial-geometry';
export function roomBounds(e: ModelElement): {
  x: number;
  y: number;
  right: number;
  bottom: number;
} {
  const points = [
    { x: 0, y: 0 },
    { x: e.width, y: 0 },
    { x: 0, y: e.depth },
    { x: e.width, y: e.depth },
  ].map((p) => worldPoint(e, p));
  return {
    x: Math.min(...points.map((p): number => p.x)),
    y: Math.min(...points.map((p): number => p.y)),
    right: Math.max(...points.map((p): number => p.x)),
    bottom: Math.max(...points.map((p): number => p.y)),
  };
}
export function roomsFit(building: Building, elements: ModelElement[]): boolean {
  const f = building.footprint;
  return elements
    .filter((e): boolean => e.kind === 'room')
    .every((e): boolean => {
      const b = roomBounds(e);
      return (
        b.x >= f.x - 1e-6 &&
        b.y >= f.y - 1e-6 &&
        b.right <= f.x + f.width + 1e-6 &&
        b.bottom <= f.y + f.depth + 1e-6
      );
    });
}
export function roomCollisions(elements: ModelElement[]): string[] {
  const rooms = elements.filter((e): boolean => e.kind === 'room');
  return rooms.flatMap((a, index): string[] =>
    rooms
      .slice(index + 1)
      .filter((b): boolean => sameFloorOverlap(a, b))
      .map((b): string => `${a.id}/${b.id}: rooms overlap.`),
  );
}
function sameFloorOverlap(a: ModelElement, b: ModelElement): boolean {
  if ((a.levelId ?? 'G') !== (b.levelId ?? 'G')) return false;
  const x = roomBounds(a),
    y = roomBounds(b);
  return (
    x.x < y.right - 1e-6 &&
    y.x < x.right - 1e-6 &&
    x.y < y.bottom - 1e-6 &&
    y.y < x.bottom - 1e-6
  );
}
