import type { Building } from './building/building-schema';
import type { ModelElement } from './element-schema';
interface Point {
  x: number;
  y: number;
}
export function roomPlacementPoints(
  footprint: Building['footprint'],
  rooms: ModelElement[],
): Point[] {
  const grid = Array.from({ length: 100 }, (_, n) => ({
    x: footprint.x + (n % 10) * 3,
    y: footprint.y + Math.floor(n / 10) * 3,
  }));
  const xs = edges(footprint.x, footprint.width, rooms, 'x');
  const ys = edges(footprint.y, footprint.depth, rooms, 'y');
  return [...grid, ...xs.flatMap((x) => ys.map((y) => ({ x, y })))];
}
function edges(
  start: number,
  size: number,
  rooms: ModelElement[],
  axis: 'x' | 'y',
): number[] {
  const dimension = axis === 'x' ? 'width' : 'depth';
  return [
    ...new Set([
      start,
      start + size - 3,
      ...rooms.flatMap((room) => [room[axis] - 3, room[axis] + room[dimension]]),
    ]),
  ].filter((value) => value >= start && value + 3 <= start + size);
}
