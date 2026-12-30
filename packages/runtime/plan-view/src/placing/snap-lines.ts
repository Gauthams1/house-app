import { roomBounds } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element, Place } from '@house/editor-state';
import type { Point } from '@house/scene';
import { boxAround, movedBy } from './boxes';
/**
 * `pointer` moves in steps of 0.10 m and is pulled by edges nearby. `keys` keeps the exact
 * step of an arrow key, so it is only pulled over the last few centimetres. `free` goes
 * where it is held.
 */
export type SnapMode = 'pointer' | 'keys' | 'free';
export interface Snap {
  mode: SnapMode;
  /** How near an edge has to be to pull the piece, in metres. */
  reach: number;
}
/** A thin line that shows what the piece is lined up with, in metres. */
export interface Guide {
  from: Point;
  to: Point;
}
/** An edge to line up with: its place on one axis and its extent on the other. */
export interface SnapLine {
  at: number;
  from: number;
  to: number;
}
export interface SnapLines {
  x: SnapLine[];
  y: SnapLine[];
}
/** What a piece can line up with on one floor. Made once per change, not per move. */
export interface SnapFloor extends Place {
  rooms: Element[];
  edges: SnapLines;
  plot?: Box | undefined;
  /** Where the house may stand: the plot without its setbacks. */
  buildable?: Box | undefined;
}
export function snapFloor(place: Place): SnapFloor {
  const { elements, building, activeLevel } = place;
  const rooms = elements.filter(
    (e): boolean =>
      e.kind === 'room' && (!building || (e.levelId ?? 'G') === activeLevel),
  );
  const straight = rooms.filter((r): boolean => r.rotation % 90 === 0);
  const floor = { ...place, rooms, edges: boxLines(straight.map(roomBounds)) };
  if (!building) return floor;
  const { width, depth, left, right, front, rear } = building.plot;
  return {
    ...floor,
    plot: { x: 0, y: 0, right: width, bottom: depth },
    buildable: { x: left, y: front, right: width - right, bottom: depth - rear },
  };
}
export function boxLines(boxes: (Box | undefined)[]): SnapLines {
  const known = boxes.filter((b): b is Box => !!b);
  return {
    x: known.flatMap((b): SnapLine[] =>
      [b.x, b.right].map((at) => ({ at, from: b.y, to: b.bottom })),
    ),
    y: known.flatMap((b): SnapLine[] =>
      [b.y, b.bottom].map((at) => ({ at, from: b.x, to: b.right })),
    ),
  };
}
export const joined = (a: SnapLines, b: SnapLines): SnapLines => ({
  x: [...a.x, ...b.x],
  y: [...a.y, ...b.y],
});
export function toStep(value: number, mode: SnapMode): number {
  const perMetre = mode === 'pointer' ? 10 : 100;
  return Math.round(value * perMetre) / perMetre;
}
/** The smallest move that puts one of the edges on a line, otherwise onto the grid. */
function pull(edges: number[], lines: SnapLine[], { mode, reach }: Snap): number {
  const [first = 0] = edges;
  const near = edges
    .flatMap((edge) => lines.map((line): number => line.at - edge))
    .filter((shift): boolean => mode !== 'free' && Math.abs(shift) < reach)
    .sort((a, b): number => Math.abs(a) - Math.abs(b))[0];
  return near ?? toStep(first, mode) - first;
}
/** The edges of a box that can line up. A column also has its middle. */
const edgesOf = (from: number, to: number, middle: boolean): number[] =>
  middle ? [from, to, (from + to) / 2] : [from, to];
export function snapBox(box: Box, lines: SnapLines, snap: Snap, middle = false): Box {
  return movedBy(
    box,
    pull(edgesOf(box.x, box.right, middle), lines.x, snap),
    pull(edgesOf(box.y, box.bottom, middle), lines.y, snap),
  );
}
export function snapPoint(at: Point, lines: SnapLines, snap: Snap): Point {
  const { x, y } = snapBox(boxAround(at, { width: 0, depth: 0 }), lines, snap);
  return { x, y };
}
/** One line for each edge of the piece that is level with something on the floor. */
export function guidesFor(box: Box, lines: SnapLines, middle = false): Guide[] {
  const upright = alongs(edgesOf(box.x, box.right, middle), lines.x, [box.y, box.bottom]);
  const level = alongs(edgesOf(box.y, box.bottom, middle), lines.y, [box.x, box.right]);
  return [
    ...upright.map(({ at, from, to }) => ({
      from: { x: at, y: from },
      to: { x: at, y: to },
    })),
    ...level.map(({ at, from, to }) => ({
      from: { x: from, y: at },
      to: { x: to, y: at },
    })),
  ];
}
function alongs(edges: number[], lines: SnapLine[], own: [number, number]): SnapLine[] {
  return [...new Set(edges)].flatMap((edge): SnapLine[] => {
    const level = lines.filter((l): boolean => Math.abs(l.at - edge) < 1e-6);
    if (!level.length) return [];
    const from = Math.min(own[0], ...level.map((l) => l.from));
    const to = Math.max(own[1], ...level.map((l) => l.to));
    return [{ at: edge, from, to }];
  });
}
