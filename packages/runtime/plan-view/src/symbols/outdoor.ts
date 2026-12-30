import {
  branches,
  cuts,
  line,
  oval,
  rays,
  rect,
  scallop,
  shape,
  star,
  units,
} from './path-tools';
import type { DrawSymbol } from './path-tools';
const bumps = (w: number, d: number): number =>
  Math.min(18, Math.max(7, Math.round(((w + d) / 2) * 4)));

export const tree: DrawSymbol = (w, d) => ({
  body: scallop(bumps(w, d), w / 2, d / 2),
  detail: branches(7, w / 2, d / 2) + oval([0, 0], Math.min(w, d) * 0.03),
});
export const palm: DrawSymbol = (w, d) => ({
  body: star(11, w / 2, d / 2, 0.3),
  detail: rays(11, [w / 2, d / 2], 0.05, 0.86) + oval([0, 0], 0.08),
});
export const shrub: DrawSymbol = (w, d) => ({
  body: scallop(bumps(w, d), w / 2, d / 2),
  detail: scallop(6, w * 0.24, d * 0.24),
});
/** Ribbed column cactus from above. */
export const cactus: DrawSymbol = (w, d) => ({
  body: oval([0, 0], w / 2, d / 2),
  detail: rays(12, [w / 2, d / 2], 0.55, 1) + oval([0, 0], w * 0.14, d * 0.14),
});
export const rosette: DrawSymbol = (w, d) => ({
  body: star(12, w / 2, d / 2, 0.42),
  detail: rays(12, [w / 2, d / 2], 0.1, 0.7),
});
/** Thin canes or blades that spread from one point. */
export const canes: DrawSymbol = (w, d) => ({
  body: '',
  detail: rays(16, [w / 2, d / 2], 0.08, 1) + oval([0, 0], Math.min(w, d) * 0.08),
});
export const rock: DrawSymbol = (w, d) => {
  const [x, y] = [w / 2, d / 2];
  return {
    material: 'stone',
    body: shape(
      [-x * 0.5, -y],
      [x * 0.45, -y * 0.9],
      [x, -y * 0.1],
      [x * 0.7, y * 0.8],
      [-x * 0.2, y],
      [-x, y * 0.35],
    ),
    detail:
      line([-x * 0.5, -y], [-x * 0.1, -y * 0.1], [x, -y * 0.1]) +
      line([-x * 0.1, -y * 0.1], [-x * 0.2, y]),
  };
};
export const pot: DrawSymbol = (w, d) => ({
  body: oval([0, 0], w / 2, d / 2),
  detail: oval([0, 0], w * 0.36, d * 0.36),
});
/** Panel of cells on a grid. */
export const solarPanel: DrawSymbol = (w, d) => ({
  material: 'metal',
  body: rect([-w / 2, -d / 2, w, d]),
  detail:
    cuts(w, 0.3, 6)
      .map((x) => line([x, -d / 2], [x, d / 2]))
      .join('') +
    cuts(d, 0.3, 10)
      .map((y) => line([-w / 2, y], [w / 2, y]))
      .join(''),
});
/** Roof between two windscreens; the bonnet points to the front (+y), as in 3D. */
export const car: DrawSymbol = (w, d) => {
  const glass = (y: number, bow: number): string =>
    `M${units(-w * 0.4)} ${units(y)}Q0 ${units(y + bow)} ${units(w * 0.4)} ${units(y)}`;
  const side = (x: number): string => line([x, -d * 0.28], [x * 0.92, d * 0.06]);
  return {
    material: 'metal',
    body: rect([-w / 2, -d / 2, w, d], w * 0.26),
    detail: [
      glass(d * 0.17, d * 0.05),
      glass(d * 0.06, d * 0.03),
      glass(-d * 0.28, -d * 0.02),
      glass(-d * 0.38, -d * 0.03),
      side(-w * 0.36),
      side(w * 0.36),
    ].join(''),
  };
};
export const motorcycle: DrawSymbol = (w, d) => ({
  material: 'metal',
  body: rect([-w * 0.14, -d / 2, w * 0.28, d], w * 0.14),
  detail:
    line([-w / 2, d * 0.2], [w / 2, d * 0.2]) +
    rect([-w * 0.2, -d * 0.26, w * 0.4, d * 0.34], w * 0.12),
});
