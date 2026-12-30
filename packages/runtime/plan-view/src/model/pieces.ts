import { circulationMetrics, swingDirection, worldPoint } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { shownHeight } from '../geometry/object-height';
import { symbolOutlines } from '../geometry/shadow';
import { wallOutline } from '../geometry/wall-path';
import { CUT_HEIGHT } from '../geometry/wall-runs';
import type { WallRun } from '../geometry/wall-runs';
import { UNITS } from '../plan-camera';
import * as furniture from '../symbols/furniture';
import { drawFor, isPlant, planSymbol } from '../symbols/symbol-kind';
import { blockFaces, piece } from './blocks';
import type { Block, Piece, Stuff } from './blocks';
import { plantPiece } from './plants';
import { facePath, flatAt, GROUND } from './projection';
export function wallPieces(runs: WallRun[]): Piece[] {
  return runs.map((run) =>
    piece([
      {
        outline: wallOutline(run, runs),
        bottom: 0,
        top: run.top,
        stuff: 'card',
        cut: run.solid,
      },
    ]),
  );
}
/** What stands on a floor. Rooms, voids and ground surfaces are drawn flat instead. */
export function elementPiece(e: Element, building?: Building): Piece | undefined {
  if (isPlant(e)) return plantPiece(e);
  switch (e.kind) {
    case 'furniture':
      return furniturePiece(e);
    case 'door':
      return doorPiece(e);
    case 'window':
      return piece([paneBlock(e)], [], e.id);
    case 'stair':
      return stairPiece(e, building);
    case 'component':
      return componentPiece(e);
    default:
      return undefined;
  }
}
/**
 * The outline the plan draws, pulled up to the height of the object, its lines on top.
 * Seats and beds are low, with their back or headboard standing at the full height.
 */
function furniturePiece(e: Element): Piece {
  const { body, top = '', detail, material = 'soft' } = planSymbol(e);
  const height = shownHeight(e);
  const back = backs.get(drawFor(e)) ?? 0;
  const seat = back ? height * 0.55 : height;
  const pull = (d: string, stuff: Stuff): Block[] =>
    symbolOutlines(e, d).map((outline) => ({ outline, bottom: 0, top: seat, stuff }));
  const lines = { className: 'model-line', d: detail, transform: flatOn(e, seat) };
  const low = piece([...pull(body, material), ...pull(top, 'wood')], [lines], e.id);
  const part = { x: -e.width / 2, y: -e.depth / 2, width: e.width, depth: back };
  const high = box(e, part, { bottom: seat, top: height, stuff: material });
  return { ...low, faces: [...low.faces, ...(back ? blockFaces(high) : [])] };
}
/** Lays the lines of a symbol on top of its element. */
function flatOn(e: Element, height: number): string {
  const place = `translate(${String(e.x * UNITS)} ${String(e.y * UNITS)})`;
  return `${flatAt(height)} ${place} rotate(${String(e.rotation)})`;
}
/** How deep the back of a seat or a bed is, in metres. It is always at the far side. */
const backs = new Map([
  [furniture.sofa, 0.22],
  [furniture.cornerSofa, 0.22],
  [furniture.chair, 0.07],
  [furniture.bed, 0.08],
]);
/** Wider openings are glazed doors slid aside; one leaf that size would fill the room. */
const WIDEST_LEAF = 1.6;
function doorPiece(e: Element): Piece | undefined {
  if (e.width > WIDEST_LEAF) return undefined;
  const hinge = e.opening?.hinge === 'right' ? e.width - 0.05 : 0;
  const reach = swingDirection(e.opening) * e.width;
  const leaf = { x: Math.min(0, reach), y: hinge, width: e.width, depth: 0.05 };
  return piece([box(e, leaf, { top: CUT_HEIGHT, stuff: 'wood' })], [], e.id);
}
function paneBlock(e: Element): Block {
  const pane = { x: -0.03, y: 0, width: 0.06, depth: e.width };
  const bottom = Math.min(e.opening?.sill ?? 0, CUT_HEIGHT);
  return box(e, pane, { bottom, top: CUT_HEIGHT, stuff: 'glass', cut: true });
}
/** The flight is as low as the sawn walls, so every step shows and it still arrives on top. */
function stairPiece(e: Element, building?: Building): Piece {
  const { rise, risers } = circulationMetrics(e, { building });
  const count = Math.max(2, Math.min(24, risers || Math.round(e.depth / 0.28)));
  const steps = Array.from({ length: count }, (_, i): Block => {
    const up = rise >= 0 ? i + 1 : count - i;
    const tread = {
      x: 0,
      y: (i * e.depth) / count,
      width: e.width,
      depth: e.depth / count,
    };
    return box(e, tread, { top: (up / count) * CUT_HEIGHT, stuff: 'soft' });
  });
  const treads = steps.map(({ outline, top }) => facePath(outline.map((p) => [p, top])));
  return piece(steps, [{ className: 'model-line', d: treads.join('') }], e.id);
}
const stuffOf: Partial<Record<string, Stuff>> = {
  boundary: 'garden',
  retaining: 'garden',
  gate: 'metal',
  railing: 'glass',
  screen: 'wood',
};
/** Garden walls are kept low, or the near ones would hide the garden. */
const GARDEN_WALL = 0.5;
/** Cut at the height of the plan; what hangs above it is left off, like the ceiling. */
function componentPiece(e: Element): Piece | undefined {
  const { type = 'wall', offset = 0 } = e.architecture ?? {};
  if (offset >= CUT_HEIGHT) return undefined;
  const stuff = stuffOf[type] ?? 'card';
  const top = offset + (e.height ?? 0.2);
  const shape = ['garden', 'metal'].includes(stuff)
    ? { bottom: GROUND, top: Math.min(top, GARDEN_WALL) }
    : { bottom: offset, top: Math.min(top, CUT_HEIGHT), cut: top > CUT_HEIGHT };
  const whole = { x: 0, y: 0, width: e.width, depth: e.depth };
  return piece([box(e, whole, { ...shape, stuff })], [], e.id);
}
interface Part {
  x: number;
  y: number;
  width: number;
  depth: number;
}
/** A box given in the element's own metres, turned and moved with it. */
function box(
  e: Element,
  part: Part,
  shape: Partial<Block> & Pick<Block, 'top' | 'stuff'>,
): Block {
  const [right, bottom] = [part.x + part.width, part.y + part.depth];
  const corners: Point[] = [
    { x: part.x, y: part.y },
    { x: right, y: part.y },
    { x: right, y: bottom },
    { x: part.x, y: bottom },
  ];
  return { bottom: 0, ...shape, outline: corners.map((p) => worldPoint(e, p)) };
}
