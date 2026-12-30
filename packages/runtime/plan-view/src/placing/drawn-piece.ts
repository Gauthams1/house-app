import { localPoint, worldPoint } from '@house/project-model';
import type { Box } from '@house/project-model';
import { partDefaults } from '@house/editor-state';
import type { PartType } from '@house/editor-state';
import { partInHand } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { Point } from '@house/scene';
import { boxBetween, cornerOf, inset, into } from './boxes';
import { guides, partLines, roomLines, VOID_EDGE } from './piece-at';
import type { PlacedPiece, Surroundings } from './piece-at';
import { boxLines, snapPoint } from './snap-lines';
/** From where the button went down to where the pointer is now, in metres. */
export interface Stroke {
  from: Point;
  to: Point;
}
/** Shorter than this both ways is a slip of the hand, in metres. */
const SLIP = 0.3;
const LEAST = 0.1;
export const isSlip = ({ from, to }: Stroke): boolean =>
  Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) < SLIP;
/** The piece with the size that was drawn. Both ends line up like the piece itself does. */
export function drawnPiece(
  hand: Hand,
  stroke: Stroke,
  around: Surroundings,
): PlacedPiece | undefined {
  if (hand.tool === 'room') return drawnRoom(stroke, around);
  if (hand.tool === 'void') return drawnVoid(hand, stroke, around);
  const type = partInHand(hand);
  if (!type) return undefined;
  return partDefaults[type].shape === 'line'
    ? drawnLine(type, hand.depth, stroke, around)
    : drawnArea(type, stroke, around);
}
const sizeOf = (box: Box): { width: number; depth: number } => ({
  width: length(box.right - box.x),
  depth: length(box.bottom - box.y),
});
const length = (n: number): number => Math.max(LEAST, Math.round(n * 1000) / 1000);
function drawnRoom(
  { from, to }: Stroke,
  { floor, snap, finish }: Surroundings,
): PlacedPiece {
  const lines = roomLines(floor);
  const box = boxBetween(snapPoint(from, lines, snap), snapPoint(to, lines, snap));
  const { x, y } = box;
  return {
    piece: { kind: 'room', x, y, ...sizeOf(box), material: finish },
    guides: guides(box, lines, snap),
  };
}
function drawnArea(
  type: PartType,
  { from, to }: Stroke,
  { floor, snap }: Surroundings,
): PlacedPiece {
  const lines = partLines(floor);
  const box = boxBetween(snapPoint(from, lines, snap), snapPoint(to, lines, snap));
  const { x, y } = box;
  return {
    piece: { kind: 'part', type, x, y, ...sizeOf(box), rotation: 0 },
    guides: guides(box, lines, snap),
  };
}
/** Walls and railings run straight along the longer way of the stroke. */
function drawnLine(
  type: PartType,
  thickness: number,
  stroke: Stroke,
  { floor, snap }: Surroundings,
): PlacedPiece {
  const lines = partLines(floor);
  const from = snapPoint(stroke.from, lines, snap);
  const to = snapPoint(stroke.to, lines, snap);
  const level = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
  const half = type === 'wall' ? 0 : thickness / 2;
  const line = boxBetween(from, level ? { x: to.x, y: from.y } : { x: from.x, y: to.y });
  const box = level
    ? { ...line, y: line.y - half, bottom: line.bottom + half }
    : { ...line, x: line.x - half, right: line.right + half };
  const rotation = level ? 0 : 90;
  const width = length(level ? line.right - line.x : line.bottom - line.y);
  return {
    piece: {
      kind: 'part',
      type,
      ...cornerOf(box, rotation),
      width,
      depth: thickness,
      rotation,
    },
    guides: guides(line, lines, snap),
  };
}
function drawnVoid(
  hand: Hand,
  { from, to }: Stroke,
  { floor, snap }: Surroundings,
): PlacedPiece | undefined {
  const room = floor.rooms.find((r): boolean => r.id === hand.roomId);
  if (!room) return undefined;
  const inner = inset({ x: 0, y: 0, right: room.width, bottom: room.depth }, VOID_EDGE);
  const [a, b] = [from, to].map((p) => {
    const at = snapPoint(localPoint(room, p), boxLines([inner]), snap);
    const { x, y } = into({ ...at, right: at.x, bottom: at.y }, inner);
    return { x, y };
  }) as [Point, Point];
  const box = boxBetween(a, b);
  return {
    piece: { kind: 'void', roomId: room.id, ...worldPoint(room, box), ...sizeOf(box) },
    guides: [],
  };
}
