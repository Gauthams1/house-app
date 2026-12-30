import { UNITS } from '../plan-camera';
type XY = [x: number, y: number];
/** Points an absolute path command reaches, given where it starts. */
const reached: Record<string, (from: XY, n: number[]) => XY[]> = {
  M: (_, n) => [end(n)],
  L: (_, n) => [end(n)],
  // The middle of a quadratic curve is its widest point for the symbols drawn here.
  Q: ([x, y], n) => [
    [(x + 2 * (n[0] ?? 0) + (n[2] ?? 0)) / 4, (y + 2 * (n[1] ?? 0) + (n[3] ?? 0)) / 4],
    end(n),
  ],
  // Half an ellipse, drawn between its left and right ends, bulges by its height.
  A: ([x, y], n) => {
    const half = Math.abs(end(n)[0] - x) > 1.9 * (n[0] ?? 0);
    return half ? [[x, y - (n[1] ?? 0)], [x, y + (n[1] ?? 0)], end(n)] : [end(n)];
  },
};
function end(n: number[]): XY {
  return [n.at(-2) ?? 0, n.at(-1) ?? 0];
}
/** Bounds in metres of the paths made by the symbol tools. */
export function pathExtent(
  path: string,
): Record<'left' | 'top' | 'right' | 'bottom', number> {
  let at: XY = [0, 0];
  const points = [...path.matchAll(/([MLQA])([^MLQAz]*)/g)].flatMap(
    ([, command, body]) => {
      const n = [...(body ?? '').matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]));
      const through = reached[command ?? '']?.(at, n) ?? [];
      at = through.at(-1) ?? at;
      return through;
    },
  );
  const [xs, ys] = [0, 1].map((i) => points.map((p) => (p[i] ?? 0) / UNITS)) as [
    number[],
    number[],
  ];
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
