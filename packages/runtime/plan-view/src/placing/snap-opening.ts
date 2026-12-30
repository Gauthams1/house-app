import {
  containsPoint,
  localPoint,
  wallLength,
  wallPoint,
  walls,
} from '@house/project-model';
import type { Wall } from '@house/project-model';
import type { Element, PieceOf } from '@house/editor-state';
import type { Point } from '@house/scene';
import { toStep } from './snap-lines';
import type { Guide, Snap, SnapFloor } from './snap-lines';
type Opening = PieceOf<'door' | 'window'>;
/** Room for the wall that joins at a corner, in metres. */
const CLEAR = 0.15;
interface Spot {
  room: Element;
  wall: Wall;
  length: number;
  /** Distance of the pointer from the wall's start, along the wall. */
  along: number;
  /** How far off the wall the pointer is. */
  off: number;
}
/** Doors and windows slide along the nearest wall that is long enough for them. */
export function openingAt(
  kind: Opening['kind'],
  width: number,
  at: Point,
  { floor, snap }: { floor: SnapFloor; snap: Snap },
): { piece: Opening; guides: Guide[] } | undefined {
  const spot = floor.rooms
    .flatMap((room) => walls.map((wall) => spotOn(room, wall, at)))
    .filter(({ length }): boolean => length >= width)
    .sort((a, b): number => a.off - b.off)[0];
  if (!spot) return undefined;
  const { room, wall, length } = spot;
  const middle = (length - width) / 2;
  const centred =
    snap.mode !== 'free' && Math.abs(spot.along - length / 2) < snap.reach * 0.6;
  const least = snap.mode === 'free' ? 0 : Math.min(CLEAR, middle);
  const wanted = toStep(spot.along - width / 2, snap.mode);
  const offset = centred
    ? middle
    : Math.min(length - width - least, Math.max(least, wanted));
  return {
    piece: { kind, roomId: room.id, wall, offset: round(offset), width },
    guides: centred ? [middleOfWall(room, wall, length)] : [],
  };
}
const round = (n: number): number => Math.round(n * 1000) / 1000;
/** A wall between two rooms belongs to the side the pointer is on. */
function spotOn(room: Element, wall: Wall, at: Point): Spot {
  const p = localPoint(room, at);
  const length = wallLength(room, wall);
  const [along, across] = wall === 'north' || wall === 'south' ? [p.x, p.y] : [p.y, p.x];
  const line = { north: 0, west: 0, south: room.depth, east: room.width }[wall];
  const past = Math.max(0, -along, along - length);
  const own = containsPoint(room, at) ? 0.02 : 0;
  return { room, wall, length, along, off: Math.hypot(across - line, past * 2) - own };
}
/** A short line across the wall, at half its length. */
function middleOfWall(room: Element, wall: Wall, length: number): Guide {
  const at = wallPoint(room, wall, length / 2);
  const ahead = wallPoint(room, wall, length);
  const [dx, dy] = [ahead.x - at.x, ahead.y - at.y].map((n) => n / (length / 2)) as [
    number,
    number,
  ];
  return {
    from: { x: at.x - dy * 0.6, y: at.y + dx * 0.6 },
    to: { x: at.x + dy * 0.6, y: at.y - dx * 0.6 },
  };
}
