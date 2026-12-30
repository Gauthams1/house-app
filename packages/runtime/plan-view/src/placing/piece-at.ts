import { containsPoint, localPoint, worldPoint } from '@house/project-model';
import type { Box } from '@house/project-model';
import { partInHand } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { Element, Piece } from '@house/editor-state';
import type { Point } from '@house/scene';
import { boxAround, clearBox, cornerOf, fits, inset, into, keptIn } from './boxes';
import type { Size } from './boxes';
import { boxLines, guidesFor, joined, snapBox } from './snap-lines';
import type { Guide, Snap, SnapFloor, SnapLines } from './snap-lines';
import { objectAt } from './snap-object';
import { openingAt } from './snap-opening';
/** Where the hand is, and how often the piece was turned. */
export interface Pose {
  at: Point;
  /** Degrees, in steps of 90. */
  turned: number;
}
export interface Surroundings {
  floor: SnapFloor;
  snap: Snap;
  /** Finish of a new room. */
  finish: string;
}
/** A piece with its place in the house, and the lines that show what it is level with. */
export interface PlacedPiece {
  piece: Piece;
  guides: Guide[];
}
type Finder = (hand: Hand, pose: Pose, around: Surroundings) => PlacedPiece | undefined;
const finders: Record<Hand['tool'], Finder> = {
  room: roomAtPoint,
  door: openingAtPoint,
  window: openingAtPoint,
  stair: linkAt,
  ramp: linkAt,
  void: voidAt,
  asset: assetAt,
  wall: partAt,
  component: partAt,
  planting: partAt,
};
/** Where the piece in hand would stand. Undefined when nothing on this floor can hold it. */
export function pieceAt(
  hand: Hand,
  pose: Pose,
  around: Surroundings,
): PlacedPiece | undefined {
  return finders[hand.tool](hand, pose, around);
}
/** Rooms line up with rooms, and with the setbacks of the plot. */
export const roomLines = ({ edges, buildable }: SnapFloor): SnapLines =>
  joined(edges, boxLines([buildable]));
export const partLines = ({ edges, plot }: SnapFloor): SnapLines =>
  joined(edges, boxLines([plot]));
function roomAtPoint(
  { width, depth }: Hand,
  { at }: Pose,
  { floor, snap, finish }: Surroundings,
): PlacedPiece {
  const lines = roomLines(floor);
  const box = settle(boxAround(at, { width, depth }), {
    lines,
    snap,
    outer: floor.buildable,
  });
  return {
    piece: { kind: 'room', x: box.x, y: box.y, width, depth, material: finish },
    guides: guides(box, lines, snap),
  };
}
interface Settling {
  lines: SnapLines;
  snap: Snap;
  outer: Box | undefined;
  middle?: boolean;
}
function settle(box: Box, { lines, snap, outer, middle }: Settling): Box {
  const level = snapBox(box, lines, snap, middle);
  return snap.mode === 'free' ? level : keptIn(level, outer);
}
export const guides = (
  box: Box,
  lines: SnapLines,
  snap: Snap,
  middle = false,
): Guide[] => (snap.mode === 'free' ? [] : guidesFor(box, lines, middle));
function openingAtPoint(
  { tool, width }: Hand,
  { at }: Pose,
  around: Surroundings,
): PlacedPiece | undefined {
  return openingAt(tool === 'window' ? 'window' : 'door', width, at, around);
}
/** A stair stands inside the room under the pointer when it fits between the walls. */
function linkAt(
  { tool, width, depth, to = '' }: Hand,
  { at, turned }: Pose,
  { floor, snap }: Surroundings,
): PlacedPiece {
  const box = boxAround(at, { width, depth }, turned);
  const room = roomUnder(at, floor);
  const inner = room && clearBox(room);
  const inside = inner && fits(box, inner) && snap.mode !== 'free' ? inner : undefined;
  const lines = inside ? boxLines([inside]) : partLines(floor);
  const settled = settle(box, { lines, snap, outer: floor.plot });
  const placed = inside ? into(settled, inside) : settled;
  return {
    piece: {
      kind: tool === 'ramp' ? 'ramp' : 'stair',
      ...{ ...cornerOf(placed, turned), width, depth, rotation: turned, to },
    },
    guides: guides(placed, lines, snap),
  };
}
/** A wall is placed by its centre line, everything else by its outline. */
function partAt(
  hand: Hand,
  { at, turned }: Pose,
  { floor, snap }: Surroundings,
): PlacedPiece | undefined {
  const type = partInHand(hand);
  if (!type) return undefined;
  const { width, depth } = hand;
  const middle = type === 'column';
  const lines = partLines(floor);
  const outline: Size = { width, depth: type === 'wall' ? 0 : depth };
  const outer = floor.plot;
  const box = settle(boxAround(at, outline, turned), { lines, snap, outer, middle });
  return {
    piece: {
      kind: 'part',
      type,
      ...cornerOf(box, turned),
      width,
      depth,
      rotation: turned,
    },
    guides: guides(box, lines, snap, middle),
  };
}
/** A void keeps a little floor on every side of its room. */
export const VOID_EDGE = 0.1;
function voidAt(
  hand: Hand,
  { at }: Pose,
  { floor, snap }: Surroundings,
): PlacedPiece | undefined {
  const room = floor.rooms.find((r): boolean => r.id === hand.roomId);
  if (!room) return undefined;
  const inner = inset({ x: 0, y: 0, right: room.width, bottom: room.depth }, VOID_EDGE);
  const width = Math.min(hand.width, inner.right - inner.x);
  const depth = Math.min(hand.depth, inner.bottom - inner.y);
  const box = snapBox(
    boxAround(localPoint(room, at), { width, depth }),
    boxLines([inner]),
    snap,
  );
  const corner = worldPoint(room, into(box, inner));
  return {
    piece: { kind: 'void', roomId: room.id, ...corner, width, depth },
    guides: [],
  };
}
function assetAt(
  { item = '' }: Hand,
  pose: Pose,
  around: Surroundings,
): PlacedPiece | undefined {
  const standing = objectAt(item, pose, around);
  if (!standing) return undefined;
  const { x, y, rotation } = standing;
  return {
    piece: { kind: 'object', assetId: item, x, y, rotation },
    guides: standing.guides,
  };
}
/** The room under a point of this floor. */
export const roomUnder = (at: Point, { rooms }: SnapFloor): Element | undefined =>
  rooms.find((r): boolean => containsPoint(r, at));
