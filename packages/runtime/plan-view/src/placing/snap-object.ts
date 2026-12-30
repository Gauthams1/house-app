import {
  assetCatalog,
  containsPoint,
  localPoint,
  worldPoint,
} from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import {
  boxAround,
  clearBox,
  fits,
  inset,
  into,
  keptIn,
  middleOf,
  movedBy,
  wallHalf,
} from './boxes';
import type { Size } from './boxes';
import { boxLines, guidesFor, snapBox, toStep } from './snap-lines';
import type { Guide, Snap, SnapFloor } from './snap-lines';
/** A library item by its centre. */
export interface Standing extends Point {
  rotation: number;
  guides: Guide[];
}
interface Held {
  size: Size;
  /** Turned by hand, in degrees. */
  turned: number;
  at: Point;
}
/** Furniture turns its back to a wall once its own edge is this close to it, in metres. */
const NEAR_WALL = 0.35;
/** Nobody puts the back of a tree or a car against a wall. */
const outdoor = new Set(['Vegetation', 'Vehicles', 'Site props']);
const items = new Map(assetCatalog.map((a) => [a.id, a]));
export function objectAt(
  assetId: string,
  { at, turned }: Omit<Held, 'size'>,
  { floor, snap }: { floor: SnapFloor; snap: Snap },
): Standing | undefined {
  const asset = items.get(assetId);
  if (!asset) return undefined;
  const held = { size: asset, turned, at };
  const room = floor.rooms.find((r): boolean => containsPoint(r, at));
  if (!room || snap.mode === 'free' || outdoor.has(asset.category))
    return standing(held, floor, snap);
  if (snap.mode === 'keys') return besideWall(room, held, snap);
  return againstWall(room, held, snap) ?? standing(held, floor, snap);
}
function standing({ size, turned, at }: Held, floor: SnapFloor, snap: Snap): Standing {
  const centre = { x: toStep(at.x, snap.mode), y: toStep(at.y, snap.mode) };
  const box = boxAround(centre, size, turned);
  const inside = snap.mode === 'free' ? box : keptIn(box, floor.plot);
  return { ...middleOf(inside), rotation: turned, guides: [] };
}
/** Arrow keys never turn a piece. They close the last centimetres to a wall. */
function besideWall(room: Element, { size, turned, at }: Held, snap: Snap): Standing {
  const lines = boxLines(room.rotation % 90 === 0 ? [clearBox(room)] : []);
  const box = snapBox(boxAround(at, size, turned), lines, snap);
  return { ...middleOf(box), rotation: turned, guides: guidesFor(box, lines) };
}
/** A wall as seen from the piece: how it turns its back to it, and where the wall is. */
interface Side {
  turn: number;
  x: number;
  y: number;
  gap: (piece: Box, floor: Box) => number;
}
const sides: Side[] = [
  { turn: 0, x: 0, y: -1, gap: (b, floor): number => b.y - floor.y },
  { turn: 90, x: 1, y: 0, gap: (b, floor): number => floor.right - b.right },
  { turn: 180, x: 0, y: 1, gap: (b, floor): number => floor.bottom - b.bottom },
  { turn: 270, x: -1, y: 0, gap: (b, floor): number => b.x - floor.x },
];
/** With its back flat against the nearest wall, or undefined when that is too far away. */
function backToWall(
  floor: Box,
  { size, turned, at }: Held,
): { box: Box; rotation: number } | undefined {
  const pointer = boxAround(at, { width: 0, depth: 0 });
  const [side] = [...sides].sort((a, b) => a.gap(pointer, floor) - b.gap(pointer, floor));
  const { turn = 0, x = 0, y = 0 } = side ?? {};
  const rotation = (turn + turned) % 360;
  const box = boxAround(at, size, rotation);
  const gap = side?.gap(box, floor) ?? Infinity;
  if (gap > NEAR_WALL || !fits(box, floor)) return undefined;
  return { box: movedBy(box, x * gap, y * gap), rotation };
}
/** Close to a corner the piece goes into the corner. */
function againstWall(room: Element, held: Held, snap: Snap): Standing | undefined {
  const outline = { x: 0, y: 0, right: room.width, bottom: room.depth };
  const floor = inset(outline, wallHalf(room));
  const back = backToWall(floor, { ...held, at: localPoint(room, held.at) });
  if (!back) return undefined;
  const lines = boxLines([floor]);
  const box = into(snapBox(back.box, lines, snap), floor);
  return {
    ...worldPoint(room, middleOf(box)),
    rotation: (back.rotation + room.rotation) % 360,
    guides: guidesFor(box, lines).map((g) => ({
      from: worldPoint(room, g.from),
      to: worldPoint(room, g.to),
    })),
  };
}
