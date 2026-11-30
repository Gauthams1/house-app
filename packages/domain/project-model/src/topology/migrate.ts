import { roomCollisions } from '../building/building-spaces';
import type { ProjectFile } from '../project-file';
import type { ModelElement, Wall } from '../element-schema';
import { walls, wallPoint, wallLength, localPoint } from '../spatial-coordinates';
import { nextElementId } from '../building/building-initialize';
import { isExplicitWall, wallEnds, near } from './geometry';
export function migrateTopology(file: ProjectFile): void {
  const rooms = file.elements.filter((e) => e.kind === 'room');
  if (roomCollisions(rooms).length)
    throw new Error('Resolve overlapping rooms before migration.');
  if (!rooms.length) throw new Error('Add rooms before creating explicit walls.');
  if (rooms.some((e) => !!e.wallBindings) || file.elements.some(isExplicitWall))
    throw new Error(
      'Explicit topology already exists. Migration cannot replace stable wall IDs.',
    );
  if (rooms.some((e) => Math.abs(e.rotation % 360) > 1e-6))
    throw new Error(
      'Migration requires unrotated rectangular rooms. Angled boundaries need explicit resolution.',
    );
  for (const room of rooms) bindRoom(room, file.elements);
  file.elements = file.elements.map((e) => migrateOpening(e, file.elements));
}
export function bindRoom(room: ModelElement, all: ModelElement[]): void {
  const bindings = {} as NonNullable<ModelElement['wallBindings']>;
  for (const edge of walls) bindings[edge] = wallFor(room, edge, all).id;
  room.wallBindings = bindings;
}
function wallFor(room: ModelElement, edge: Wall, all: ModelElement[]): ModelElement {
  const a = wallPoint(room, edge, 0),
    b = wallPoint(room, edge, wallLength(room, edge));
  const existing = all.find(
    (e) =>
      isExplicitWall(e) &&
      (e.levelId ?? 'G') === (room.levelId ?? 'G') &&
      sameEnds(e, a, b),
  );
  if (existing) return existing;
  const start = a.x < b.x || (Math.abs(a.x - b.x) < 1e-6 && a.y < b.y) ? a : b;
  const end = start === a ? b : a;
  const wall = createWall(room, all, start, end);
  all.push(wall);
  return wall;
}
function createWall(
  room: ModelElement,
  all: ModelElement[],
  start: { x: number; y: number },
  end: { x: number; y: number },
): ModelElement {
  return {
    id: nextElementId(all, 'W'),
    name: `${room.name} boundary`,
    kind: 'component',
    levelId: room.levelId ?? 'G',
    ...start,
    width: Math.hypot(end.x - start.x, end.y - start.y),
    depth: room.finishes?.thickness ?? 0.12,
    rotation: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
    height: room.height ?? 2.8,
    material: room.finishes?.interior ?? 'plaster',
    architecture: { type: 'wall', offset: 0, anchor: 'building' },
    finishes: room.finishes,
  };
}
function sameEnds(
  e: ModelElement,
  a: { x: number; y: number },
  b: { x: number; y: number },
): boolean {
  const [c, d] = wallEnds(e);
  return (near(a, c) && near(b, d)) || (near(a, d) && near(b, c));
}
function migrateOpening(e: ModelElement, all: ModelElement[]): ModelElement {
  const opening = e.opening,
    room = all.find((r) => r.id === opening?.roomId);
  if (!opening || !room?.wallBindings) return e;
  const wall = all.find((w) => w.id === room.wallBindings?.[opening.wall]);
  if (!wall) throw new Error('Cannot resolve opening host.');
  return {
    ...e,
    rotation: wall.rotation - 90,
    opening: { ...opening, hostWallId: wall.id, offset: localPoint(wall, e).x },
  };
}
