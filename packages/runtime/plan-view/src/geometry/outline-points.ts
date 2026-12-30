import type { Point } from '@house/scene';
/** Corners of every closed shape in a symbol outline. Reads what path-tools write. */
export function outlinePoints(d: string): Point[][] {
  return d.split('z').filter(Boolean).map(shapePoints);
}
function shapePoints(d: string): Point[] {
  const points: Point[] = [];
  for (const [, command = '', text = ''] of d.matchAll(/([MLQA])([^MLQA]*)/g)) {
    const n = text.trim().split(/\s+/).map(Number);
    const from = points.at(-1);
    if (command === 'Q' && from) points.push(...curve(from, n));
    else if (command === 'A' && from) points.push(...arc(from, n));
    else points.push(end(n));
  }
  return points;
}
const end = (n: number[]): Point => {
  const [x = 0, y = 0] = n.slice(-2);
  return { x, y };
};
const PIECES = 4;
const shares = Array.from({ length: PIECES }, (_, i) => (i + 1) / PIECES);
function curve(from: Point, n: number[]): Point[] {
  const [cx = 0, cy = 0] = n;
  const to = end(n);
  const at = (a: number, c: number, b: number, t: number): number =>
    (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t ** 2 * b;
  return shares.map((t) => ({ x: at(from.x, cx, to.x, t), y: at(from.y, cy, to.y, t) }));
}
interface Arc {
  centre: Point;
  start: number;
  turn: number;
}
/** Arcs are at most half an ellipse, clockwise, with upright axes: corners and ovals. */
function arc(from: Point, n: number[]): Point[] {
  const [rx = 1, ry = 1] = n;
  const to = end(n);
  const { centre, start, turn } = circleArc(
    { x: from.x / rx, y: from.y / ry },
    { x: to.x / rx, y: to.y / ry },
  );
  const count = Math.max(1, Math.round(turn / 0.4));
  return Array.from({ length: count }, (_, i): Point => {
    const angle = start + (turn * (i + 1)) / count;
    return {
      x: (centre.x + Math.cos(angle)) * rx,
      y: (centre.y + Math.sin(angle)) * ry,
    };
  });
}
/** The arc from a to b, on a circle of radius 1. */
function circleArc(a: Point, b: Point): Arc {
  const half = { x: (b.x - a.x) / 2, y: (b.y - a.y) / 2 };
  const chord = Math.min(1, Math.hypot(half.x, half.y)) || 1;
  const lift = Math.sqrt(1 - chord ** 2) / chord;
  const centre = { x: a.x + half.x - half.y * lift, y: a.y + half.y + half.x * lift };
  const start = Math.atan2(a.y - centre.y, a.x - centre.x);
  return { centre, start, turn: 2 * Math.asin(chord) };
}
