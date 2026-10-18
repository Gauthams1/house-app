import type { ModelElement, Wall } from './element-schema';
import { walls, wallLength, wallPoint } from './spatial-geometry';
export interface PhysicalWall {
  owner: string;
  peers: string[];
  levelId: string;
  wall: Wall;
  start: number;
  length: number;
  key: string;
}
interface Edge {
  room: ModelElement;
  wall: Wall;
  axis: 'x' | 'y';
  fixed: number;
  start: number;
  end: number;
  origin: number;
  direction: number;
}
export function physicalWalls(elements: ModelElement[]): PhysicalWall[] {
  const edges = elements
    .filter((e): boolean => e.kind === 'room' && !e.wallBindings)
    .flatMap(roomEdges);
  return edges.flatMap((edge): PhysicalWall[] => ownedParts(edge, edges));
}
function roomEdges(room: ModelElement): Edge[] {
  return walls.flatMap((wall): Edge[] => {
    const a = wallPoint(room, wall, 0),
      b = wallPoint(room, wall, wallLength(room, wall));
    const horizontal = Math.abs(a.y - b.y) < 1e-6;
    if (!horizontal && Math.abs(a.x - b.x) >= 1e-6) return [];
    const start = horizontal ? a.x : a.y,
      end = horizontal ? b.x : b.y;
    return [
      {
        room,
        wall,
        axis: horizontal ? 'x' : 'y',
        fixed: horizontal ? a.y : a.x,
        start: Math.min(start, end),
        end: Math.max(start, end),
        origin: start,
        direction: Math.sign(end - start),
      },
    ];
  });
}
function ownedParts(edge: Edge, all: Edge[]): PhysicalWall[] {
  const aligned = all.filter(
    (other): boolean =>
      other.axis === edge.axis &&
      Math.abs(other.fixed - edge.fixed) < 1e-6 &&
      (other.room.levelId ?? 'G') === (edge.room.levelId ?? 'G'),
  );
  const points = [...new Set(aligned.flatMap((e): number[] => [e.start, e.end]))].sort(
    (a, b): number => a - b,
  );
  return points
    .slice(0, -1)
    .flatMap((start, n): PhysicalWall[] =>
      makePart(edge, aligned, start, points[n + 1] ?? start),
    );
}
function makePart(
  edge: Edge,
  aligned: Edge[],
  start: number,
  end: number,
): PhysicalWall[] {
  if (start < edge.start - 1e-6 || end > edge.end + 1e-6) return [];
  const covering = aligned
    .filter((e): boolean => e.start <= start + 1e-6 && e.end >= end - 1e-6)
    .sort((a, b): number => a.room.id.localeCompare(b.room.id));
  if (covering[0]?.room.id !== edge.room.id) return [];
  const levelId = edge.room.levelId ?? 'G';
  return [
    {
      owner: edge.room.id,
      peers: covering.slice(1).map((e): string => e.room.id),
      levelId,
      wall: edge.wall,
      start: Math.min(
        (start - edge.origin) * edge.direction,
        (end - edge.origin) * edge.direction,
      ),
      length: end - start,
      key: `${levelId}:${edge.axis}:${edge.fixed.toFixed(4)}:${start.toFixed(4)}:${end.toFixed(4)}`,
    },
  ];
}
