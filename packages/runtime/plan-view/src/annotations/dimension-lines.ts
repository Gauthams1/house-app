import type { Box } from '@house/project-model';
import type { Element, Preferences } from '@house/editor-state';
import { lengthLabel } from '@house/editor-react';
import { roomBounds } from '@house/project-model';
import type { PlanBounds } from '../plan-bounds';
import { isDetailed, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { faceChain } from './face-chain';
/** Distance from the house to the room chain and to the overall size, in pixels. */
const CHAIN = 24;
const OVERALL = 44;
const TICK = 4;
/** Average width of a digit, and the height of the text above its line. */
const DIGIT = 6.4;
const HEIGHT = 15;
type Axis = 'x' | 'y';
export interface DimensionText {
  text: string;
  /** Space it takes on screen, in pixels. */
  box: Box;
  transform: string;
}
/** One dimension line along a face of the house, in pixels. */
export interface DimensionLine {
  id: string;
  path: string;
  /** The line itself, with its ticks. */
  box: Box;
  texts: DimensionText[];
  overall: boolean;
}
/**
 * Room by room along the north and west faces, then the overall size outside that.
 * Without rooms, the size of the ground for the first one.
 */
export function dimensionLines(
  elements: Element[],
  view: PlanView,
  preferences: Preferences,
  ground?: PlanBounds,
): DimensionLine[] {
  const rooms = elements.filter((e): boolean => e.kind === 'room').map(roomBounds);
  const measured = rooms.length || !ground ? rooms : [boxOf(ground)];
  if (!measured.length) return [];
  const corner = toScreen(view, {
    x: Math.min(...measured.map((b): number => b.x)),
    y: Math.min(...measured.map((b): number => b.y)),
  });
  return (['x', 'y'] as const).flatMap((axis): DimensionLine[] => {
    const marks = faceChain(measured, axis);
    const face = axis === 'x' ? corner.y : corner.x;
    const split = marks.length > 2 && isDetailed(view);
    const chain = { axis, view, preferences };
    const ends = [marks[0] ?? 0, marks.at(-1) ?? 0];
    const outer = lineAt(chain, ends, face - (split ? OVERALL : CHAIN), true);
    return split ? [lineAt(chain, marks, face - CHAIN, false), outer] : [outer];
  });
}
const boxOf = ({ minX: x, minY: y, width, depth }: PlanBounds): Box => ({
  ...{ x, y },
  right: x + width,
  bottom: y + depth,
});
interface Chain {
  axis: Axis;
  view: PlanView;
  preferences: Preferences;
}
/** `marks` are metres along the face, `at` is the pixel position of the line across it. */
function lineAt(
  chain: Chain,
  marks: number[],
  at: number,
  overall: boolean,
): DimensionLine {
  const { axis, view, preferences } = chain;
  const places = marks.map((m): number => toScreen(view, { x: m, y: m })[axis]);
  const texts = marks.slice(1).flatMap((end, i): DimensionText[] => {
    const label = lengthLabel(end - (marks[i] ?? end), preferences);
    const text = overall ? label : label.replace(/ m$/, '');
    const [from, to] = [places[i] ?? 0, places[i + 1] ?? 0];
    const width = text.length * DIGIT;
    return to - from < width + 8 ? [] : [textAt(axis, text, (from + to) / 2, at)];
  });
  return {
    id: `${axis}${overall ? '-overall' : ''}`,
    path: linePath(axis, places, at),
    box: boxFor(axis, [Math.min(...places), Math.max(...places)], [at - TICK, at + TICK]),
    texts,
    overall,
  };
}
function textAt(axis: Axis, text: string, middle: number, at: number): DimensionText {
  const half = (text.length * DIGIT) / 2;
  const [x, y] = axis === 'x' ? [middle, at - 5] : [at - 5, middle];
  return {
    text,
    box: boxFor(axis, [middle - half, middle + half], [at - HEIGHT, at]),
    transform: `translate(${String(x)} ${String(y)})${axis === 'x' ? '' : ' rotate(-90)'}`,
  };
}
type Range = [from: number, to: number];
function boxFor(axis: Axis, along: Range, across: Range): Box {
  const [[x, right], [y, bottom]] = axis === 'x' ? [along, across] : [across, along];
  return { x, y, right, bottom };
}
/** One line with a slanted tick at every mark, the way drawings are dimensioned by hand. */
function linePath(axis: Axis, marks: number[], at: number): string {
  const point = (along: number, across: number): string =>
    axis === 'x'
      ? `${String(along)} ${String(across)}`
      : `${String(across)} ${String(along)}`;
  const [first = 0, last = 0] = [marks[0], marks.at(-1)];
  const ticks = marks.map(
    (m): string => `M${point(m - TICK, at + TICK)}L${point(m + TICK, at - TICK)}`,
  );
  return `M${point(first, at)}L${point(last, at)}${ticks.join('')}`;
}
