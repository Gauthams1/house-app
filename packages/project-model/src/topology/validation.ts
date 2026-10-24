import { roomCollisions } from '../building/building-spaces';
import type { ModelElement } from '../element-schema';
import { matchesEdge, isExplicitWall, wallEnds, near, hostOpening } from './geometry';
import { walls } from '../spatial-coordinates';
export function validTopology(all: ModelElement[]): boolean {
  if (
    all.some((e) => !!e.wallBindings) &&
    all.some((e) => e.kind === 'room' && !e.wallBindings)
  )
    return false;
  const byId = new Map(all.map((e) => [e.id, e]));
  return (
    all.every((e) => validElement(e, byId, all)) &&
    !partialWalls(all) &&
    !roomCollisions(all.filter((e) => !!e.wallBindings)).length
  );
}
function validElement(
  e: ModelElement,
  byId: Map<string, ModelElement>,
  all: ModelElement[],
): boolean {
  if (e.wallBindings) return validBoundRoom(e, byId);
  if (e.opening) {
    const room = byId.get(e.opening.roomId);
    if (room?.wallBindings || e.opening.hostWallId) return validWallOpening(e, all);
  }
  return (
    !isExplicitWall(e) ||
    (e.kind === 'component' && Math.abs(e.rotation % 90) < 1e-6 && !!e.height)
  );
}
function validBoundRoom(e: ModelElement, all: Map<string, ModelElement>): boolean {
  if (e.kind !== 'room') return false;
  return walls.every((edge) => {
    const wall = all.get(e.wallBindings?.[edge] ?? '');
    return (
      !!wall &&
      isExplicitWall(wall) &&
      (wall.levelId ?? 'G') === (e.levelId ?? 'G') &&
      matchesEdge(e, edge, wall)
    );
  });
}
function validWallOpening(e: ModelElement, all: ModelElement[]): boolean {
  const opening = e.opening;
  if (!opening?.hostWallId) return false;
  const room = all.find((r) => r.id === opening.roomId);
  const wall = all.find((w) => w.id === opening.hostWallId);
  const resolved = hostOpening(e, all);
  if (!wall || !resolved || !room) return false;
  return (
    bindingFor(room, opening.wall) === wall.id &&
    near(e, resolved) &&
    Math.abs(e.rotation - resolved.rotation) < 1e-6 &&
    fitsOpening(e, wall)
  );
}
function fitsOpening(e: ModelElement, wall: ModelElement): boolean {
  const o = e.opening;
  if (!o) return false;
  return (
    o.offset >= 0 &&
    o.offset + e.width <= wall.width + 1e-6 &&
    (o.sill ?? 0) + o.height <= (wall.height ?? 0) + 1e-6
  );
}

function partialWalls(all: ModelElement[]): boolean {
  const list = all.filter(isExplicitWall);
  return list.some((a, i) => list.slice(i + 1).some((b) => overlap(a, b)));
}
function overlap(a: ModelElement, b: ModelElement): boolean {
  if (a.levelId !== b.levelId) return false;
  const [p, q] = wallEnds(a),
    [r, s] = wallEnds(b);
  const horizontal = Math.abs(p.y - q.y) < 1e-6;
  if (horizontal !== Math.abs(r.y - s.y) < 1e-6) return false;
  const axis = horizontal ? 'x' : 'y',
    fixed = horizontal ? 'y' : 'x';
  return (
    Math.abs(p[fixed] - r[fixed]) < 1e-6 &&
    Math.min(Math.max(p[axis], q[axis]), Math.max(r[axis], s[axis])) -
      Math.max(Math.min(p[axis], q[axis]), Math.min(r[axis], s[axis])) >
      1e-6
  );
}

function bindingFor(
  room: ModelElement,
  edge: keyof NonNullable<ModelElement['wallBindings']>,
): string | undefined {
  return room.wallBindings?.[edge];
}
