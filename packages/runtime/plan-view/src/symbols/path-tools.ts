import { UNITS } from '../plan-camera';
/** `body` is filled and outlined; `detail` is thin line work on top of it. */
export interface PlanSymbol {
  body: string;
  detail: string;
  /** A wooden table top standing among the chairs of a set. */
  top?: string;
  /** What the body is made of, when that is not cloth or white ceramic. */
  material?: 'wood' | 'stone' | 'metal';
}
/** Draws in metres around the centre of a footprint. The back of an object faces -y. */
export type DrawSymbol = (width: number, depth: number) => PlanSymbol;
export type Rect = [x: number, y: number, width: number, height: number];
type XY = [x: number, y: number];
export function units(metres: number): string {
  return String(Math.round(metres * UNITS * 10) / 10);
}
const at = ([x, y]: XY): string => `${units(x)} ${units(y)}`;
export function line(...points: XY[]): string {
  return points.map((p, i): string => `${i ? 'L' : 'M'}${at(p)}`).join('');
}
export function shape(...points: XY[]): string {
  return `${line(...points)}z`;
}
/** Rectangle; `radius` rounds its corners. */
export function rect([x, y, w, h]: Rect, radius = 0): string {
  const r = Math.min(radius, w / 2, h / 2);
  if (r <= 0) return shape([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
  const corner = (px: number, py: number): string =>
    `A${at([r, r])} 0 0 1 ${at([px, py])}`;
  return [
    `M${at([x + r, y])}L${at([x + w - r, y])}${corner(x + w, y + r)}`,
    `L${at([x + w, y + h - r])}${corner(x + w - r, y + h)}`,
    `L${at([x + r, y + h])}${corner(x, y + h - r)}`,
    `L${at([x, y + r])}${corner(x + r, y)}z`,
  ].join('');
}
export function oval([cx, cy]: XY, rx: number, ry = rx): string {
  const half = (to: number): string => `A${at([rx, ry])} 0 0 1 ${at([to, cy])}`;
  return `M${at([cx - rx, cy])}${half(cx + rx)}${half(cx - rx)}z`;
}
/** Points spread evenly around an ellipse, starting at the back. */
export function around(count: number, rx: number, ry: number, turn = 0): XY[] {
  return Array.from({ length: count }, (_, i): XY => {
    const angle = ((i + turn) / count) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * rx, Math.sin(angle) * ry];
  });
}
/** Straight lines out from the centre, between two shares of the radius. */
export function rays(count: number, [rx, ry]: XY, from: number, to: number): string {
  return around(count, rx, ry)
    .map(([x, y]): string => line([x * from, y * from], [x * to, y * to]))
    .join('');
}
/** Boughs with two twigs each, as a bare crown looks from above. */
export function branches(count: number, rx: number, ry: number): string {
  const at = (angle: number, share: number): XY => [
    Math.cos(angle) * rx * share,
    Math.sin(angle) * ry * share,
  ];
  return Array.from({ length: count }, (_, i): string => {
    const angle = ((i + 0.3) / count) * Math.PI * 2;
    const fork = at(angle, 0.34);
    return (
      line(at(angle, 0.05), at(angle, 0.7)) +
      line(at(angle - 0.42, 0.66), fork, at(angle + 0.42, 0.66))
    );
  }).join('');
}
/** Leafy outline: `count` bumps whose tips touch the ellipse. */
export function scallop(count: number, rx: number, ry: number): string {
  const inner = 0.9;
  const tips = around(count, rx, ry, 0.5);
  const dips = around(count, rx * inner, ry * inner);
  const [first] = dips;
  if (!first) return '';
  const bumps = tips.map((tip, i): string => {
    const next = dips[(i + 1) % count] ?? first;
    const start = dips[i] ?? first;
    // A quadratic curve reaches half way to its control point.
    const control: XY = [
      2 * tip[0] - (start[0] + next[0]) / 2,
      2 * tip[1] - (start[1] + next[1]) / 2,
    ];
    return `Q${at(control)} ${at(next)}`;
  });
  return `M${at(first)}${bumps.join('')}z`;
}
/** Pointed leaves: tips on the ellipse, notches at `inner` of its radius. */
export function star(count: number, rx: number, ry: number, inner: number): string {
  const tips = around(count, rx, ry);
  const notches = around(count, rx * inner, ry * inner, 0.5);
  return shape(...tips.flatMap((tip, i): XY[] => [tip, notches[i] ?? tip]));
}
/** Splits a length into equal parts near `ideal` metres and returns the inner cuts. */
export function cuts(length: number, ideal: number, most = 12): number[] {
  const count = Math.min(most, Math.max(1, Math.round(length / ideal)));
  return Array.from(
    { length: count - 1 },
    (_, i) => ((i + 1) * length) / count - length / 2,
  );
}
