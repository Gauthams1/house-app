import { line, oval, rect } from './path-tools';
import type { DrawSymbol } from './path-tools';

/** Single basin with its tap at the back. */
export const vanity: DrawSymbol = (w, d) => {
  const rx = Math.min(0.31, w * 0.34);
  return {
    body: rect([-w / 2, -d / 2, w, d]),
    detail:
      oval([0, d * 0.06], rx, d * 0.32) +
      oval([0, d * 0.06], 0.025) +
      line([0, -d * 0.42], [0, -d * 0.2]),
  };
};
export const sink: DrawSymbol = (w, d) => {
  const bowl = w * 0.36;
  const y = -d * 0.28;
  return {
    material: 'stone',
    body: rect([-w / 2, -d / 2, w, d]),
    detail: [-w * 0.23, w * 0.23]
      .map(
        (x) => rect([x - bowl / 2, y, bowl, d * 0.64], 0.05) + oval([x, d * 0.04], 0.025),
      )
      .concat(line([0, -d * 0.44], [0, -d * 0.1]))
      .join(''),
  };
};
export const toilet: DrawSymbol = (w, d) => ({
  body:
    rect([-w / 2, -d / 2, w, d * 0.24], 0.03) + oval([0, d * 0.14], w * 0.38, d * 0.36),
  detail: oval([0, d * 0.16], w * 0.27, d * 0.26),
});
/** Tray falling to a central drain. */
export const showerTray: DrawSymbol = (w, d) => ({
  body: rect([-w / 2, -d / 2, w, d], 0.03),
  detail:
    line([-w / 2, -d / 2], [w / 2, d / 2]) +
    line([w / 2, -d / 2], [-w / 2, d / 2]) +
    oval([0, 0], 0.05),
});
export const showerSet: DrawSymbol = (w, d) => ({
  body: oval([0, d / 2 - w / 2], w / 2),
  detail:
    line([-w * 0.3, -d / 2], [w * 0.3, -d / 2]) +
    line([0, -d / 2], [0, d / 2 - w / 2]) +
    oval([0, d / 2 - w / 2], w * 0.3),
});
/** Tall fridge on the left, range with four rings on the right. */
export const appliances: DrawSymbol = (w, d) => {
  const split = -w * 0.02;
  const range = { x: w * 0.24, rx: w * 0.12, ry: d * 0.22 };
  return {
    material: 'stone',
    body:
      rect([-w / 2, -d / 2, w / 2 + split, d]) + rect([split, -d / 2, w / 2 - split, d]),
    detail: [-1, 1]
      .flatMap((side) =>
        [-1, 1].map((row) =>
          oval([range.x + side * range.rx, row * range.ry], Math.min(w * 0.08, d * 0.14)),
        ),
      )
      .concat(line([-w / 2, d * 0.42], [split, d * 0.42]))
      .join(''),
  };
};
export const washer: DrawSymbol = (w, d) => ({
  body: rect([-w / 2, -d / 2, w, d], 0.03),
  detail:
    oval([0, 0], Math.min(w, d) * 0.33) + line([-w / 2, d * 0.42], [w / 2, d * 0.42]),
});
/** Mechanical equipment: a box with one diagonal. */
export const equipment: DrawSymbol = (w, d) => ({
  material: 'metal',
  body: rect([-w / 2, -d / 2, w, d]),
  detail: line([-w / 2, d / 2], [w / 2, -d / 2]),
});
export const light: DrawSymbol = (w, d) => {
  const [rx, ry] = [w / 2, d / 2];
  const k = Math.SQRT1_2;
  return {
    body: oval([0, 0], rx, ry),
    detail:
      line([-rx * k, -ry * k], [rx * k, ry * k]) +
      line([rx * k, -ry * k], [-rx * k, ry * k]),
  };
};
export const curtain: DrawSymbol = (w, d) => {
  const folds = Math.max(4, Math.round(w / 0.16));
  const points = Array.from({ length: folds + 1 }, (_, i): [number, number] => [
    (i / folds) * w - w / 2,
    (i % 2 ? 1 : -1) * d * 0.4,
  ]);
  return { body: '', detail: line(...points) };
};
