import type { Box } from '@house/project-model';
import type { PlanView, ViewSize } from '../plan-camera';
import type { Figure, FigureKey, FigureString } from './element-figures';
import {
  boxOf,
  fitOn,
  isOutside,
  linePath,
  linesFor,
  startsOn,
  strokesOf,
  trackOf,
  visibleOn,
} from './figure-line';
import type { Choice, Spot, Track, Try } from './figure-line';
/** Something a figure should not hide, in pixels, and how much that would hurt. */
export interface Obstacle extends Box {
  cost: number;
  /** The measured element itself: only the share of it that is hidden counts. */
  own?: boolean;
  /** Words. A line through them hurts too. */
  text?: boolean;
}
export interface PlacedFigure extends Figure {
  left: number;
  top: number;
}
/** One dimension line with its figures, in pixels. */
export interface PlacedString {
  path: string;
  figures: PlacedFigure[];
}
interface Setting {
  size: ViewSize;
  obstacles: Obstacle[];
  taken: Box[];
  /** A figure that somebody types in stays, whatever it covers. */
  keep: FigureKey | undefined;
}
const OUTSIDE = 60;
const ON_ANOTHER = 40;
/** A figure that would hide more than this is left out, unless it is needed. */
const MOST = 3;
/**
 * Sets every figure where it hides least: never on another figure, inside the drawing, and
 * next to what it measures. Without room, only the needed figures stay.
 */
export function placeFigures(
  strings: FigureString[],
  view: PlanView,
  obstacles: Obstacle[],
  keep?: FigureKey,
): PlacedString[] {
  const taken: Box[] = [];
  return strings.flatMap((string): PlacedString[] => {
    const track = trackOf(string, view);
    const best = cheapest(choices(track, { size: view.size, obstacles, taken, keep }));
    const needed = string.needed || string.figures.some((f): boolean => f.key === keep);
    if (!best || best.cost >= (needed ? ON_ANOTHER : MOST)) return [];
    taken.push(...best.spots.map((s) => boxOf(track, s)));
    const figures = best.spots.map((s): PlacedFigure => {
      const { x, y } = boxOf(track, s);
      return { ...s.figure, left: Math.round(x), top: Math.round(y) };
    });
    return [{ path: linePath(track, best), figures }];
  });
}
function cheapest<T extends { cost: number }>(list: T[]): T | undefined {
  return list.reduce<T | undefined>((a, b) => (a && a.cost <= b.cost ? a : b), undefined);
}
/** Every line that could carry the string, with its figures set as well as they can be. */
function choices(track: Track, setting: Setting): Choice[] {
  return track.lanes.flatMap((lane, rank) =>
    linesFor(track, lane, setting.size).flatMap(({ at: line, cost }) => {
      const crossed = crossedWords(strokesOf(track, lane, line), setting) * CROSSED;
      const empty = { lane, line, spots: [], cost: cost + crossed + rank * 0.7 };
      return onLine(track, empty, setting);
    }),
  );
}
/** What it costs to draw a line through a word. */
const CROSSED = 2.2;
function crossedWords(strokes: Box[], { obstacles }: Setting): number {
  const isHit = (o: Obstacle): boolean => strokes.some((s): boolean => shared(s, o) > 0);
  return obstacles.filter((o): boolean => !!o.text && isHit(o)).length;
}
function onLine(track: Track, empty: Choice, setting: Setting): Choice[] {
  return startsOn(track, empty.lane, empty.line, setting.size).map((start) =>
    filled(track, empty, start, setting),
  );
}
/** What it costs to leave a figure out. */
const LEFT_OUT = 3.2;
function filled(track: Track, empty: Choice, start: Try, setting: Setting): Choice {
  const [main, ...rest] = track.figures;
  if (!main) return empty;
  const choice = { ...empty, cost: empty.cost + start.cost };
  const add = (spot: Spot | undefined): void => {
    choice.cost += spot?.cost ?? LEFT_OUT;
    if (spot) choice.spots = [...choice.spots, spot];
  };
  const spot = { figure: main, at: start.at, across: empty.line, cost: 0 };
  add({ ...spot, cost: costOf(boxOf(track, spot), setting) });
  for (const figure of rest) {
    const taken = [...setting.taken, ...choice.spots.map((s) => boxOf(track, s))];
    add(sideSpot(track, choice, figure, { ...setting, taken }));
  }
  return choice;
}
/** The other figures stand on the line, or one or two rows further out. */
function sideSpot(
  track: Track,
  { lane, line }: Choice,
  figure: Figure,
  setting: Setting,
): Spot | undefined {
  const at = fitOn(track, figure, visibleOn(track, line, setting.size));
  if (at === undefined) return undefined;
  const spots = [0, 1, 2].map((row): Spot => {
    const across = line + lane.out * (track.high + 5) * row;
    // The further away, the harder it is to see what a figure belongs to.
    const cost = costOf(boxOf(track, { at, across }), setting) + (row * track.high) / 28;
    return { figure, at, across, cost };
  });
  const best = cheapest(spots);
  return best && (best.cost < MOST || figure.key === setting.keep) ? best : undefined;
}
function costOf(box: Box, { size, obstacles, taken }: Setting): number {
  const hidden = obstacles.reduce((sum, o): number => sum + costOn(box, o), 0);
  const on = taken.some((t): boolean => shared(box, grown(t)) > 0) ? ON_ANOTHER : 0;
  return hidden + on + (isOutside(box, size) ? OUTSIDE : 0);
}
function costOn(box: Box, o: Obstacle): number {
  const area = shared(box, o);
  if (area <= 0) return 0;
  if (o.own) return (o.cost * area) / areaOf(o);
  return o.cost * (0.5 + area / Math.min(areaOf(box), areaOf(o)));
}
function areaOf(b: Box): number {
  return Math.max(1, (b.right - b.x) * (b.bottom - b.y));
}
/** Area that two boxes share; 0 when they do not meet. */
function shared(a: Box, b: Box): number {
  const width = Math.min(a.right, b.right) - Math.max(a.x, b.x);
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
}
/** Two figures keep three pixels between them. */
function grown({ x, y, right, bottom }: Box): Box {
  return { x: x - 3, y: y - 3, right: right + 3, bottom: bottom + 3 };
}
