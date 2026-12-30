import type { Point } from '@house/scene';
import { footprintOf, paintOrder } from './paint-order';
import type { Footprint } from './paint-order';
import { facePath } from './projection';
/** What a block is made of. Sets the colour of its faces. */
export type Stuff =
  | 'card'
  | 'glass'
  | 'soft'
  | 'wood'
  | 'stone'
  | 'metal'
  | 'leaf'
  | 'slab'
  | 'garden'
  | 'plot'
  | 'foam';
/** An outline pulled up from one height to another. */
export interface Block {
  /** Corners in metres, clockwise in plan. */
  outline: Point[];
  bottom: number;
  top: number;
  stuff: Stuff;
  /** Sawn through at the height of the plan, so its top is the black cut. */
  cut?: boolean;
}
/** One path of the finished picture. */
export interface Face {
  className: string;
  d: string;
  transform?: string;
}
/** Everything that belongs to one wall or object and is painted in one go. */
export interface Piece {
  footprint: Footprint;
  faces: Face[];
  /** The element it shows, so a selected one can turn into foam. */
  id?: string;
}
export function piece(blocks: Block[], marks: Face[] = [], id?: string): Piece {
  const parts = blocks.map((block) => ({
    block,
    footprint: footprintOf(block.outline),
  }));
  return {
    footprint: footprintOf(blocks.flatMap((b) => b.outline)),
    faces: [...paintOrder(parts).flatMap(({ block }) => blockFaces(block)), ...marks],
    ...(id && { id }),
  };
}
type Edge = [from: Point, to: Point];
/** The sides that face the viewer, far ones first, then the top. */
export function blockFaces({ outline, bottom, top, stuff, cut }: Block): Face[] {
  const edges = outline.map((p, i): Edge => [p, outline[(i + 1) % outline.length] ?? p]);
  const sides = edges
    .filter(facesViewer)
    .sort((a, b) => nearness(a) - nearness(b))
    .map(([from, to]): Face => ({
      className: `of-${stuff} ${isLit([from, to]) ? 'lit' : 'dim'}`,
      d: facePath([
        [from, bottom],
        [to, bottom],
        [to, top],
        [from, top],
      ]),
    }));
  const lid = facePath(outline.map((p) => [p, top]));
  return [...sides, { className: cut ? 'model-cut' : `of-${stuff} lid`, d: lid }];
}
/** Outlines run clockwise, so the outside of an edge is on its left: towards (dy, -dx). */
function facesViewer([a, b]: Edge): boolean {
  return b.x - a.x + (b.y - a.y) < -1e-6;
}
/** The sun stands in the north-west: west sides are bright, south sides are in shade. */
function isLit([a, b]: Edge): boolean {
  return b.x - a.x > b.y - a.y;
}
const nearness = ([a, b]: Edge): number => a.y + b.y - a.x - b.x;
/** Joins neighbours of one kind into one path, which keeps the picture small. */
export function mergeFaces(faces: Face[]): Face[] {
  const merged: Face[] = [];
  for (const face of faces) {
    const last = merged.at(-1);
    if (last && !face.transform && !last.transform && last.className === face.className)
      merged[merged.length - 1] = { ...last, d: last.d + face.d };
    else merged.push(face);
  }
  return merged;
}
