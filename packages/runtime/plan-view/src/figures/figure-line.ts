import type { Box, Point } from '@house/project-model';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import type { PlanView, ViewSize } from '../plan-camera';
import type { Figure, FigureString, Lane } from './element-figures';
/** Size of a figure on the drawing, in pixels. */
export const CHIP = { width: 52, height: 28 };
/** Kept free between a figure and the edge of the drawing. */
const EDGE = { x: 4, top: 8, bottom: 4 };
/** Kept free between an element and a figure beside it, or on it. */
const APART = { beside: 10, on: 6 };
/** Steps of a line away from the element to find a clear place. */
const STEPS = [0, 14, 30, 48, 70];
/** A string in pixels: its start on screen, and the size of a figure along and across. */
export interface Track extends FigureString {
  scale: number;
  long: number;
  high: number;
}
/** A position in pixels, and what it costs to choose it. */
export interface Try {
  at: number;
  cost: number;
}
/** Centre of a figure, along the line and across it. */
export interface Spot extends Try {
  figure: Figure;
  across: number;
}
/** A line in one of the lanes with its figures. */
export interface Choice {
  lane: Lane;
  line: number;
  spots: Spot[];
  cost: number;
}
export function trackOf(string: FigureString, view: PlanView): Track {
  const reach = (v: Point): number =>
    Math.abs(v.x) * CHIP.width + Math.abs(v.y) * CHIP.height;
  return {
    ...string,
    origin: toScreen(view, string.origin),
    scale: pixelsPerMetre(view),
    long: reach(string.along),
    high: reach(string.across),
  };
}
export function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}
function pointOn({ origin, along, across }: Track, at: number, line: number): Point {
  return {
    x: origin.x + along.x * at + across.x * line,
    y: origin.y + along.y * at + across.y * line,
  };
}
export function boxOf(track: Track, spot: { at: number; across: number }): Box {
  const { x, y } = pointOn(track, spot.at, spot.across);
  const [w, h] = [CHIP.width / 2, CHIP.height / 2];
  return { x: x - w, y: y - h, right: x + w, bottom: y + h };
}
export function isOutside(box: Box, { width, height }: ViewSize): boolean {
  return (
    box.x < EDGE.x - 0.5 ||
    box.y < EDGE.top - 0.5 ||
    box.right > width - EDGE.x + 0.5 ||
    box.bottom > height - EDGE.bottom + 0.5
  );
}
/** How far a figure can go from a point in one direction and stay inside the drawing. */
function within(from: Point, step: Point, size: ViewSize): Range {
  const [w, h] = [CHIP.width / 2 + EDGE.x, CHIP.height / 2];
  const ranges = [
    [(w - from.x) / step.x, (size.width - w - from.x) / step.x],
    [(h + EDGE.top - from.y) / step.y, (size.height - h - EDGE.bottom - from.y) / step.y],
  ].filter((r): boolean => r.every((v) => Math.abs(v) < 1e9));
  return [
    Math.max(...ranges.map((r) => Math.min(...r))),
    Math.min(...ranges.map((r) => Math.max(...r))),
  ];
}
/** Lines for one lane, nearest first. A line on the element stops before its other side. */
export function linesFor(track: Track, lane: Lane, size: ViewSize): Try[] {
  const { scale, high } = track;
  const { base, out, until } = lane;
  if (!out) return [{ at: base * scale, cost: 0 }];
  const apart = until === undefined ? APART.beside : APART.on;
  const first = base * scale + out * (high / 2 + apart);
  const steps = STEPS.map((step): Try => ({ at: first + out * step, cost: step / 60 }));
  if (until === undefined) return steps;
  // When this side of the element is out of sight, the line stands at the edge of the view.
  const pinned = clamp(first, ...within(track.origin, track.across, size));
  return [...steps, { at: pinned, cost: 1.2 }].filter(
    ({ at }): boolean => (until * scale - at) * out >= high / 2,
  );
}
type Range = [low: number, high: number];
/** The stretch a figure measures, as far as the drawing shows it. */
function shown({ scale, long }: Track, { from, to }: Figure, [low, high]: Range): Range {
  return [Math.max(from * scale, low - long / 2), Math.min(to * scale, high + long / 2)];
}
/** Places on a line for the first figure. None when what it measures is out of sight. */
export function startsOn(track: Track, lane: Lane, line: number, size: ViewSize): Try[] {
  const range = visibleOn(track, line, size);
  const [main, ...rest] = track.figures;
  if (!main || range[0] > range[1]) return [];
  const [from, to] = shown(track, main, range);
  if (from > to) return [];
  const centre = clamp((from + to) / 2, ...range);
  const reach = ((main.to - main.from) * track.scale) / 2 + track.long;
  const others = rest.length
    ? rest.map(
        (f, i) => (fitOn(track, f, range) ?? centre) + (i ? -1 : 1) * (track.long + 4),
      )
    : elsewhere(track, lane, [from, to]);
  return [
    { at: centre, cost: 0 },
    ...others
      .filter((at) => Math.abs(at - centre) < reach && at === clamp(at, ...range))
      .map((at): Try => ({ at, cost: 0.3 })),
  ];
}
/**
 * A figure alone on its line may leave the middle. On a line too short for it, it may stand
 * past the far end, but never on the element: there it would read as the element's own size.
 */
function elsewhere({ long }: Track, lane: Lane, [from, to]: Range): number[] {
  const length = to - from;
  if (!lane.out && length < long + 6) return [to + long / 2 + 4];
  return length > long + 60 ? [from + length / 4, to - length / 4] : [];
}
export function visibleOn(track: Track, line: number, size: ViewSize): Range {
  return within(pointOn(track, 0, line), track.along, size);
}
/** Middle of what a figure measures, moved so that it stays between the ends of the line. */
export function fitOn(track: Track, figure: Figure, range: Range): number | undefined {
  const [from, to] = shown(track, figure, range);
  if (from > to) return undefined;
  const ends = track.figures.flatMap((f) => [f.from * track.scale, f.to * track.scale]);
  const [start, end] = [Math.min(...ends), Math.max(...ends)];
  const inset = track.long / 2 + 7;
  const inside = clamp(
    (from + to) / 2,
    Math.min(start + inset, end),
    Math.max(end - inset, start),
  );
  return clamp(inside, ...range);
}
/** The line and its extensions back to the element, as thin boxes. */
export function strokesOf(track: Track, { base, out }: Lane, line: number): Box[] {
  const ends = track.figures.flatMap((f) => [f.from * track.scale, f.to * track.scale]);
  const [from, to] = [Math.min(...ends), Math.max(...ends)];
  const stroke = (a: Point, b: Point): Box => ({
    x: Math.min(a.x, b.x) - 1,
    y: Math.min(a.y, b.y) - 1,
    right: Math.max(a.x, b.x) + 1,
    bottom: Math.max(a.y, b.y) + 1,
  });
  const at = (end: number, across: number): Point => pointOn(track, end, across);
  const main = stroke(at(from, line), at(to, line));
  if (!out) return [main];
  const face = base * track.scale;
  return [main, ...[from, to].map((end) => stroke(at(end, face), at(end, line)))];
}
const TICK = 4;
/** The line, a slanted tick and an extension at every end, and a leader to a figure beside it. */
export function linePath(track: Track, { lane, line, spots }: Choice): string {
  const at = (along: number, across: number): string => {
    const { x, y } = pointOn(track, along, across);
    return `${half(x)} ${half(y)}`;
  };
  const ends = [...new Set(spots.flatMap((s) => [s.figure.from, s.figure.to]))].map(
    (v) => v * track.scale,
  );
  const reach = lane.out ? ends : [...ends, ...spots.map((s) => s.at)];
  const base = lane.base * track.scale + lane.out * 7;
  const marks = ends.map((end) => {
    const { x, y } = pointOn(track, end, line);
    const tick = `M${half(x - TICK)} ${half(y + TICK)}l${String(TICK * 2)} ${String(-TICK * 2)}`;
    return lane.out ? `M${at(end, base)}L${at(end, line + lane.out * 5)}${tick}` : tick;
  });
  const leaders = spots
    .filter((s): boolean => s.across !== line)
    .map(({ figure: f, at: along, across }) => {
      const from = ((f.from + f.to) / 2) * track.scale;
      return `M${at(from, line)}L${at(along, across)}`;
    });
  const [first, last] = [Math.min(...reach), Math.max(...reach)];
  return [`M${at(first, line)}L${at(last, line)}`, ...marks, ...leaders].join('');
}
/** Thin lines are sharp when they run through the middle of a pixel. */
function half(value: number): string {
  return String(Math.floor(value) + 0.5);
}
