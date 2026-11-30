import type { ModelElement } from '../element-schema';
import { worldPoint, localPoint, wallLength, wallPoint } from '../spatial-coordinates';
export function isExplicitWall(e: ModelElement): boolean {
  return e.architecture?.type === 'wall';
}
export function wallEnds(
  e: ModelElement,
): [{ x: number; y: number }, { x: number; y: number }] {
  return [{ x: e.x, y: e.y }, worldPoint(e, { x: e.width, y: 0 })];
}
export function near(a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;
}
export function matchesEdge(
  room: ModelElement,
  edge: keyof NonNullable<ModelElement['wallBindings']>,
  wall: ModelElement,
): boolean {
  const a = wallPoint(room, edge, 0),
    b = wallPoint(room, edge, wallLength(room, edge));
  const [c, d] = wallEnds(wall);
  return (near(a, c) && near(b, d)) || (near(a, d) && near(b, c));
}
export function hostOpening(
  e: ModelElement,
  all: ModelElement[],
): ModelElement | undefined {
  const opening = e.opening;
  if (!opening) return undefined;
  const room = all.find((r) => r.id === opening.roomId);
  const hostId = opening.hostWallId ?? room?.wallBindings?.[opening.wall];
  const wall = all.find((w) => w.id === hostId && isExplicitWall(w));
  if (!wall) return undefined;
  return {
    ...e,
    opening: { ...opening, hostWallId: wall.id },
    ...worldPoint(wall, { x: opening.offset, y: 0 }),
    rotation: wall.rotation - 90,
  };
}
export function roomFromWalls(room: ModelElement, all: ModelElement[]): ModelElement {
  const bindings = room.wallBindings;
  if (!bindings) return room;
  const positions = Object.fromEntries(
    Object.entries(bindings).map(([edge, id]) => {
      const wall = all.find((w) => w.id === id);
      return [edge, wall ? localPoint(room, wall) : { x: NaN, y: NaN }];
    }),
  );
  const left = position(positions, 'west', 'x'),
    top = position(positions, 'north', 'y');
  return {
    ...room,
    ...worldPoint(room, { x: left, y: top }),
    width: position(positions, 'east', 'x') - left,
    depth: position(positions, 'south', 'y') - top,
  };
}

function position(
  positions: Record<string, { x: number; y: number }>,
  key: string,
  axis: 'x' | 'y',
): number {
  return positions[key]?.[axis] ?? NaN;
}
