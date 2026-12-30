import type { Box } from '@house/project-model';
const EPSILON = 1e-3;
interface Span {
  start: number;
  end: number;
  /** Distance back from the face you look at. */
  back: number;
}
/**
 * Where walls meet a face of the house, seen from outside: `x` looks at the north face
 * from left to right, `y` at the west face from top to bottom. Includes both ends.
 */
export function faceChain(rooms: Box[], axis: 'x' | 'y'): number[] {
  const spans = rooms.map((r): Span =>
    axis === 'x'
      ? { start: r.x, end: r.right, back: r.y }
      : { start: r.y, end: r.bottom, back: r.x },
  );
  const marks = distinct(spans.flatMap((s): number[] => [s.start, s.end]));
  const seen = marks.slice(1).map((end, i): Span | undefined => {
    const middle = (end + (marks[i] ?? end)) / 2;
    return nearest(spans.filter((s): boolean => s.start < middle && s.end > middle));
  });
  return marks.filter(
    (_, i): boolean => i === 0 || i === marks.length - 1 || seen[i - 1] !== seen[i],
  );
}
function distinct(values: number[]): number[] {
  return values
    .sort((a, b): number => a - b)
    .filter((v, i, all): boolean => i === 0 || v - (all[i - 1] ?? v) > EPSILON);
}
function nearest(spans: Span[]): Span | undefined {
  return spans.reduce<Span | undefined>(
    (best, s) => (best && best.back <= s.back ? best : s),
    undefined,
  );
}
