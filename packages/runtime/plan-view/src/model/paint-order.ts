import type { Point } from '@house/scene';
/** Ground covered by a thing, in metres. */
export interface Footprint {
  x: number;
  y: number;
  right: number;
  bottom: number;
}
export function footprintOf(points: Point[]): Footprint {
  const [xs, ys] = [points.map((p) => p.x), points.map((p) => p.y)];
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
/** True when `a` stands behind `b`, seen from the south-west. */
export function isBehind(a: Footprint, b: Footprint): boolean {
  const apart = a.right + a.bottom <= b.x + b.y || b.right + b.bottom <= a.x + a.y;
  if (apart) return false;
  const [north, east] = [b.y - a.bottom, a.x - b.right];
  const [south, west] = [a.y - b.bottom, b.x - a.right];
  return Math.max(north, east) > Math.max(south, west);
}
/** Back to front: everything comes after what it can hide. */
export function paintOrder<T extends { footprint: Footprint }>(things: T[]): T[] {
  const [ordered, seen] = [[] as T[], new Set<T>()];
  const visit = (thing: T): void => {
    if (seen.has(thing)) return;
    seen.add(thing);
    for (const other of things)
      if (isBehind(other.footprint, thing.footprint)) visit(other);
    ordered.push(thing);
  };
  things.forEach(visit);
  return ordered;
}
