import { lengthLabel } from '@house/editor-react';
import type { Element, Preferences } from '@house/editor-state';
import { roomBounds } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Point } from '@house/scene';
import { faceChain } from '../annotations/face-chain';
import { blank, drawn, words } from './ink';
import { textWidth } from './letters';
import type { Pens } from './pens';
import { mm } from './placement';
import type { Placement } from './placement';
/* All sizes in millimetres. */
/** From the house to the chain of rooms, and from there to the overall size. */
const CHAIN = 8;
const OVERALL = 7;
/** Space that all figures beside a house take. */
export const FIGURES = CHAIN + OVERALL + 4;
/** Font size with capitals and figures 1.8 mm high, the least that stays readable. */
export const SMALL = 2.52;
const TICK = 0.9;
/** Witness lines go a little past the chain, and a little towards the wall they measure. */
const PAST = 1.2;
const TOWARDS = 3;
/** Baselines of figures, counted from their line towards the reader. */
const rows = { on: -0.9, above: -3.6, below: 3 };
type Axis = 'x' | 'y';
/** `x` faces lie north and south. The first two, north and west, always have figures. */
interface Face {
  axis: Axis;
  outwards: -1 | 1;
}
const faces: Face[] = [
  { axis: 'x', outwards: -1 },
  { axis: 'y', outwards: -1 },
  { axis: 'x', outwards: 1 },
  { axis: 'y', outwards: 1 },
];
interface Measured {
  elements: Element[];
  /** Everything built on this floor. Figures stay outside it. */
  house: Box;
  /** Where the drawing may lie. */
  area: Box;
  /** Around the house lies a garden, so there is less space for figures. */
  garden: boolean;
}
interface Hand {
  paper: Placement;
  pens: Pens;
  preferences: Preferences;
}
export function dimensionMarks(plan: Measured, hand: Hand): string[] {
  const rooms = plan.elements.filter((e): boolean => e.kind === 'room').map(roomBounds);
  if (!rooms.length) return [];
  return faces
    .flatMap((face): Chain[] =>
      face.outwards < 0 ? nearChains(face, rooms, plan) : farChains(face, rooms, plan),
    )
    .map((chain) => drawChain({ ...chain, clear: plan.garden }, hand));
}
/** Room by room, and outside that the overall size. */
function nearChains(face: Face, rooms: Box[], { house }: Measured): Chain[] {
  const marks = faceChain(rooms, face.axis);
  const ends = [marks[0] ?? 0, marks.at(-1) ?? 0];
  const at = edge(house, face) - CHAIN;
  if (marks.length < 3) return [{ face, marks: ends, at, bold: true }];
  return [
    { face, marks, at },
    { face, marks: ends, at: at - OVERALL, bold: true },
  ];
}
/** The south and east faces speak up when they are divided in another way. */
function farChains(face: Face, rooms: Box[], plan: Measured): Chain[] {
  const marks = farChain(rooms, face.axis);
  const at = edge(plan.house, face) + CHAIN;
  const known = figuresOf(marks) === figuresOf(faceChain(rooms, face.axis));
  const space = !plan.garden && edge(plan.area, face) - at > PAST;
  return marks.length > 2 && !known && space ? [{ face, marks, at }] : [];
}
const figuresOf = (marks: number[]): string => marks.map((m) => m.toFixed(3)).join();
/** The chain of the south or east face: turned round, what lay at the back is in front. */
function farChain(rooms: Box[], axis: Axis): number[] {
  const turned = rooms.map(({ x, y, right, bottom }): Box => ({
    x: -right,
    y: -bottom,
    right: -x,
    bottom: -y,
  }));
  return faceChain(turned, axis)
    .map((m): number => -m)
    .reverse();
}
function edge({ x, y, right, bottom }: Box, { axis, outwards }: Face): number {
  if (axis === 'x') return outwards < 0 ? y : bottom;
  return outwards < 0 ? x : right;
}
interface Chain {
  face: Face;
  /** Positions along the face, in metres. */
  marks: number[];
  /** Place of the line on the paper. */
  at: number;
  bold?: boolean;
  /** Clears the paper behind the figures. */
  clear?: boolean;
}
function drawChain({ face, marks, at, bold, clear }: Chain, hand: Hand): string {
  const { axis, outwards } = face;
  const { paper, pens, preferences } = hand;
  const places = marks.map((m): number => paper[axis] + m * paper.scale);
  const line = (along: [number, number], across: [number, number]): string => {
    const [a, b] = [point(axis, along[0], across[0]), point(axis, along[1], across[1])];
    return `M${mm(a.x)} ${mm(a.y)}L${mm(b.x)} ${mm(b.y)}`;
  };
  const witness: [number, number] = [at + outwards * PAST, at - outwards * TOWARDS];
  const ticks = places.map((p) => line([p - TICK, p + TICK], [at + TICK, at - TICK]));
  const [first = 0, last = 0] = [places[0], places.at(-1)];
  const texts = marks
    .slice(1)
    .map((m, i) => lengthLabel(m - (marks[i] ?? m), preferences).replace(/ \w+$/, ''));
  const [from, to] = [
    point(axis, first - PAST, at - 0.6),
    point(axis, last + PAST, at + 0.6),
  ];
  return [
    clear ? blank({ ...from, right: to.x, bottom: to.y }) : '',
    drawn(
      line([first - PAST, last + PAST], [at, at]) +
        places.map((p) => line([p, p], witness)).join(''),
      { pen: pens.fine },
    ),
    drawn(ticks.join(''), { pen: pens.opening }),
    ...figures(places, texts, bold).map((f) => figure({ ...f, axis, at, bold, clear })),
  ].join('');
}
const point = (axis: Axis, along: number, across: number): Point =>
  axis === 'x' ? { x: along, y: across } : { x: across, y: along };
interface Figure {
  text: string;
  /** Middle of the measured length. */
  middle: number;
  width: number;
  row: keyof typeof rows;
}
/** A figure wider than what it measures leaves its line, and never touches another one. */
function figures(places: number[], texts: string[], bold?: boolean): Figure[] {
  const free = { above: -Infinity, below: -Infinity };
  return texts.flatMap((text, i): Figure[] => {
    const [start = 0, end = 0] = [places[i], places[i + 1]];
    const width = textWidth(text, SMALL, bold);
    const middle = (start + end) / 2;
    if (width + 2 * TICK <= end - start) return [{ text, middle, width, row: 'on' }];
    const row = (['above', 'below'] as const).find((r) => middle - width / 2 > free[r]);
    if (!row) return [];
    free[row] = middle + width / 2 + TICK;
    return [{ text, middle, width, row }];
  });
}
interface Placed extends Figure {
  axis: Axis;
  at: number;
  bold: boolean | undefined;
  clear: boolean | undefined;
}
function figure(f: Placed): string {
  const base = f.at + rows[f.row];
  const { x, y } = point(f.axis, f.middle, base);
  const upright = f.axis === 'y';
  const half = f.width / 2 + 0.4;
  const [low, high] = [
    point(f.axis, f.middle - half, base - SMALL * 0.8),
    point(f.axis, f.middle + half, base + 0.3),
  ];
  // Below the line it crosses the witness lines.
  const clear = Boolean(f.clear) || f.row === 'below';
  const paper = clear ? blank({ ...low, right: high.x, bottom: high.y }) : '';
  const style = { size: SMALL, bold: f.bold, anchor: 'middle', upright } as const;
  return paper + words(f.text, { x, y, ...style });
}
