import type { ModelElement } from '../element-schema';
import { isExplicitWall, wallEnds, near, roomFromWalls, hostOpening } from './geometry';
export function editTopologyWall(
  all: ModelElement[],
  next: ModelElement,
): ModelElement[] {
  const before = all.find((e) => e.id === next.id);
  if (!before || !isExplicitWall(before)) return all;
  if (before.rotation !== next.rotation || before.width !== next.width)
    return all.map((e) => (e.id === next.id ? next : e));
  const moved = all.map((e) => moveJunctions(e, before, next));
  const rooms = moved.map((e) => roomFromWalls(e, moved));
  return rooms.map((e) => hostOpening(e, rooms) ?? e);
}
function moveJunctions(
  e: ModelElement,
  before: ModelElement,
  next: ModelElement,
): ModelElement {
  if (e.id === next.id) return next;
  if (!isExplicitWall(e) || e.levelId !== next.levelId) return e;
  const oldEnds = wallEnds(before),
    delta = { x: next.x - before.x, y: next.y - before.y };
  const ends = wallEnds(e).map((p) =>
    oldEnds.some((old) => near(old, p)) ? { x: p.x + delta.x, y: p.y + delta.y } : p,
  );
  const a = ends[0],
    b = ends[1];
  if (!a || !b) return e;
  return {
    ...e,
    ...a,
    width: Math.hypot(b.x - a.x, b.y - a.y),
    rotation: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
}
export function assertTopologyDeletion(all: ModelElement[], id: string): void {
  const refs = all.filter(
    (e) =>
      Object.values(e.wallBindings ?? {}).includes(id) || e.opening?.hostWallId === id,
  );
  if (refs.length)
    throw new Error(
      `Wall ${id} is required by ${refs.map((e) => e.id).join(', ')}. Resolve boundaries and openings first.`,
    );
  if (all.some((e) => e.id === id && !!e.wallBindings))
    throw new Error('A bounded space requires an explicit boundary-removal operation.');
}
