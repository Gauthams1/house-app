import type { ModelElement } from './element-schema';
import type { Point } from './spatial-geometry';
import { worldPoint, containsPoint, roomAt } from './spatial-geometry';
import { accessWarnings } from './opening-intervals';
function corners(room: ModelElement): Point[] {
  return [
    { x: 0, y: 0 },
    { x: room.width, y: 0 },
    { x: room.width, y: room.depth },
    { x: 0, y: room.depth },
  ].map((point): Point => worldPoint(room, point));
}
function projection(points: Point[], axis: Point): [number, number] {
  const values = points.map((p): number => p.x * axis.x + p.y * axis.y);
  return [Math.min(...values), Math.max(...values)];
}
function axes(room: ModelElement): Point[] {
  const angle = (room.rotation * Math.PI) / 180;
  return [
    { x: Math.cos(angle), y: Math.sin(angle) },
    { x: -Math.sin(angle), y: Math.cos(angle) },
  ];
}
function roomOverlap(a: ModelElement, b: ModelElement): boolean {
  if ((a.levelId ?? 'G') !== (b.levelId ?? 'G')) return false;
  return [...axes(a), ...axes(b)].every((axis): boolean => {
    const first = projection(corners(a), axis);
    const second = projection(corners(b), axis);
    return Math.min(first[1], second[1]) - Math.max(first[0], second[0]) > 0.01;
  });
}
function furnitureOutside(e: ModelElement, all: ModelElement[]): boolean {
  const room =
    all.find((item): boolean => item.id === e.roomId) ??
    roomAt(
      e,
      all.filter((r): boolean => (r.levelId ?? 'G') === (e.levelId ?? 'G')),
    );
  if (!room) return true;
  return [
    { x: -e.width / 2, y: -e.depth / 2 },
    { x: e.width / 2, y: -e.depth / 2 },
    { x: e.width / 2, y: e.depth / 2 },
    { x: -e.width / 2, y: e.depth / 2 },
  ].some((point): boolean => !containsPoint(room, worldPoint(e, point)));
}
export interface SpatialWarning {
  /** The element that a person can select to put it right. */
  id: string;
  message: string;
}
/** What is odd in a project without a building: access, overlaps and loose objects. */
export function spatialWarnings(all: ModelElement[]): SpatialWarning[] {
  const rooms = all.filter((e): boolean => e.kind === 'room');
  const access = rooms.flatMap((room): SpatialWarning[] =>
    accessWarnings(room, all).map((message) => ({ id: room.id, message })),
  );
  const overlaps = rooms.flatMap((room, index): SpatialWarning[] =>
    rooms
      .slice(index + 1)
      .filter((other): boolean => roomOverlap(room, other))
      .map((other) => ({ id: room.id, message: `Overlaps ${other.name}.` })),
  );
  const furniture = all
    .filter((e): boolean => e.kind === 'furniture' && furnitureOutside(e, all))
    .map(({ id }) => ({ id, message: 'Footprint extends outside a room.' }));
  const unhosted = all
    .filter((e): boolean => e.kind === 'door' && !e.opening)
    .map(({ id }) => ({ id, message: 'Attach this doorway to a room wall.' }));
  return [...access, ...overlaps, ...furniture, ...unhosted];
}
