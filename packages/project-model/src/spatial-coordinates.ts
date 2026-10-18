import type { ModelElement, Wall } from './element-schema';
export interface Point {
  x: number;
  y: number;
}
export const walls: Wall[] = ['north', 'east', 'south', 'west'];
export function rotatePoint(point: Point, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  return {
    x: point.x * Math.cos(angle) - point.y * Math.sin(angle),
    y: point.x * Math.sin(angle) + point.y * Math.cos(angle),
  };
}
export function worldPoint(room: ModelElement, point: Point): Point {
  const rotated = rotatePoint(point, room.rotation);
  return { x: room.x + rotated.x, y: room.y + rotated.y };
}
export function localPoint(room: ModelElement, point: Point): Point {
  return rotatePoint({ x: point.x - room.x, y: point.y - room.y }, -room.rotation);
}
export function wallLength(room: ModelElement, wall: Wall): number {
  return wall === 'north' || wall === 'south' ? room.width : room.depth;
}
export function wallPoint(room: ModelElement, wall: Wall, offset: number): Point {
  const points = {
    north: { x: offset, y: 0 },
    south: { x: offset, y: room.depth },
    west: { x: 0, y: offset },
    east: { x: room.width, y: offset },
  };
  return worldPoint(room, points[wall]);
}
