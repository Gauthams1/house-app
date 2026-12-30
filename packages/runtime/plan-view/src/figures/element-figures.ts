import { rotatePoint, worldPoint } from '@house/project-model';
import type { Building, Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { extent, middle } from '../geometry/footprint';
import { openingWall } from '../geometry/opening-wall';
import { thicknessAt } from '../geometry/wall-runs';
import type { WallRun } from '../geometry/wall-runs';
import { clearances, sideTurns } from './clearance';
import type { Clearance, Side } from './clearance';
/** The open floor, as far as measures need it. */
export interface Floor {
  elements: Element[];
  runs: WallRun[];
  building?: Building | undefined;
}
export type FigureKey = 'width' | 'depth' | 'offset' | 'remaining' | Side;
/** One measure of an element. All lengths are metres. */
export interface Figure {
  key: FigureKey;
  name: string;
  value: number;
  /** Ends of what it measures, along its line. */
  from: number;
  to: number;
  /** Other elements decide it, so it can only be read here. */
  fixed?: boolean | undefined;
}
/** Where a dimension line may stand: this far across, or further out from there. */
export interface Lane {
  base: number;
  /** Direction in which the line moves away. 0: it stands exactly here. */
  out: -1 | 0 | 1;
  /** The other side of the element, for a line that stands on the element itself. */
  until?: number;
}
/** Figures on one straight dimension line. The first one matters most. */
export interface FigureString {
  origin: Point;
  /** Direction of the line, and the direction across it. */
  along: Point;
  across: Point;
  /** Places for the line, the best first. */
  lanes: Lane[];
  figures: Figure[];
  /** It stays when there is hardly any room. */
  needed: boolean;
}
/** The measures of an element, in order of importance. */
export function elementFigures(e: Element, floor: Floor): FigureString[] {
  if (e.opening) return openingFigures(e, floor);
  const wide = size(e, { key: 'width', name: 'Width', value: e.width });
  if (e.architecture?.type === 'wall')
    return [size(e, { key: 'width', name: 'Length', value: e.width, fixed: true })];
  const name = e.kind === 'stair' || e.kind === 'ramp' ? 'Run' : 'Depth';
  const deep = size(e, { key: 'depth', name, value: e.depth });
  if (e.kind !== 'furniture')
    return e.kind === 'room' || e.width >= e.depth ? [wide, deep] : [deep, wide];
  const clear = clearances(e, floor).filter((c): boolean => c.distance >= 0.005);
  const [first, ...rest] = [...clear.map((c) => clearFigure(e, c)), wide, deep];
  return [{ ...first, needed: true }, ...rest];
}
function openingFigures(e: Element, { elements, runs }: Floor): FigureString[] {
  const wall = openingWall(e, elements);
  const room = elements.find((r): boolean => r.id === e.opening?.roomId);
  if (!wall || !room) return [];
  const across = direction(e.rotation);
  const half = thicknessAt(runs, worldPoint(e, { x: 0, y: e.width / 2 })) / 2;
  const inward = middle(room);
  const inside =
    (inward.x - wall.start.x) * across.x + (inward.y - wall.start.y) * across.y;
  const [near, far]: [Lane, Lane] = [
    { base: -half, out: -1 },
    { base: half, out: 1 },
  ];
  return [
    {
      origin: wall.start,
      along: direction(e.rotation + 90),
      across,
      lanes: inside > 0 ? [near, far] : [far, near],
      figures: openingParts(e.opening?.offset ?? 0, e.width, wall.length),
      needed: true,
    },
  ];
}
function openingParts(offset: number, width: number, length: number): Figure[] {
  const end = offset + width;
  return [
    { key: 'width', name: 'Width', value: width, from: offset, to: end },
    { key: 'offset', name: 'Offset along wall', value: offset, from: 0, to: offset },
    {
      key: 'remaining',
      name: 'Remaining wall',
      value: length - end,
      from: end,
      to: length,
    },
  ];
}
type Size = Pick<Figure, 'name' | 'value' | 'fixed'> & { key: 'width' | 'depth' };
/** Width or depth, measured along a side of the element's own frame. */
function size(e: Element, figure: Size): FigureString {
  const own = extent(e);
  const wide = figure.key === 'width';
  const fixed = figure.fixed ?? !!e.wallBindings;
  return {
    origin: worldPoint(e, wide ? { x: own.x, y: 0 } : { x: 0, y: own.y }),
    along: direction(e.rotation + (wide ? 0 : 90)),
    across: direction(e.rotation + (wide ? 90 : 0)),
    lanes: wide ? besides(e, own.y, own.bottom) : besides(e, own.x, own.right),
    figures: [{ ...figure, from: 0, to: figure.value, fixed }],
    needed: e.kind !== 'furniture',
  };
}
/** Lines on both sides of an element. Furniture shows its size on itself where that fits. */
function besides(e: Element, low: number, high: number): Lane[] {
  const wall = e.kind === 'room' ? (e.finishes?.thickness ?? 0.12) / 2 : 0;
  const outer: Lane[] = [
    { base: low - wall, out: -1 },
    { base: high + wall, out: 1 },
  ];
  const inner: Lane[] = [
    { base: high - wall, out: -1, until: low + wall },
    { base: low + wall, out: 1, until: high - wall },
  ];
  return e.kind === 'furniture' ? [...inner, ...outer] : [...outer, ...inner];
}
function clearFigure(e: Element, { side, distance, from, to }: Clearance): FigureString {
  const own = extent(e);
  const flat = side === 'left' || side === 'right';
  const start = {
    right: { x: own.right, y: 0 },
    left: { x: own.x, y: 0 },
    front: { x: 0, y: own.bottom },
    back: { x: 0, y: own.y },
  }[side];
  const along = direction(e.rotation + sideTurns[side]);
  return {
    origin: worldPoint(e, start),
    along,
    across: direction(e.rotation + (flat ? 90 : 0)),
    lanes: [0.5, 0.25, 0.75].map((share) => ({
      base: from + (to - from) * share,
      out: 0,
    })),
    figures: [
      {
        key: side,
        name: `Clear distance ${compass(along)}`,
        value: distance,
        from: 0,
        to: distance,
      },
    ],
    needed: false,
  };
}
function direction(degrees: number): Point {
  return rotatePoint({ x: 1, y: 0 }, degrees);
}
/** Sides are named the way walls are: up on the sheet is north. */
function compass({ x, y }: Point): string {
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'east' : 'west';
  return y > 0 ? 'south' : 'north';
}
