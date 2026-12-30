import { cuts, line, oval, rect, shape } from './path-tools';
import type { DrawSymbol, Rect } from './path-tools';
const whole = (w: number, d: number): Rect => [-w / 2, -d / 2, w, d];

export const bed: DrawSymbol = (w, d) => {
  const pillows = w < 1.3 ? [0] : [-w * 0.235, w * 0.235];
  const pillow = w < 1.3 ? w * 0.7 : w * 0.41;
  const cover = -d * 0.18;
  return {
    body: rect(whole(w, d), 0.05),
    detail: [
      line([-w / 2, -d * 0.455], [w / 2, -d * 0.455]),
      ...pillows.map((x) => rect([x - pillow / 2, -d * 0.415, pillow, d * 0.19], 0.06)),
      line([-w / 2, cover], [w / 2, cover]),
      line([-w / 2, cover + d * 0.07], [w / 2, cover + d * 0.07]),
    ].join(''),
  };
};
const ARM = 0.18;
const BACK = 0.24;
export const sofa: DrawSymbol = (w, d) => {
  const seat = w - ARM * 2;
  const back = -d / 2 + BACK;
  return {
    body: rect(whole(w, d), 0.08),
    detail: [
      line(
        [-w / 2 + ARM, d / 2],
        [-w / 2 + ARM, back],
        [w / 2 - ARM, back],
        [w / 2 - ARM, d / 2],
      ),
      ...cuts(seat, 0.75, 4).map((x) => line([x, back], [x, d / 2])),
    ].join(''),
  };
};
/** Sofa with a chaise on its left, seen from above with its back to the wall. */
export const cornerSofa: DrawSymbol = (w, d) => {
  const [left, right, top] = [-w / 2, w / 2, -d / 2];
  const chaise = left + w * 0.36;
  const front = top + d * 0.6;
  const back = top + BACK;
  return {
    body: shape(
      [left, top],
      [right, top],
      [right, front],
      [chaise, front],
      [chaise, d / 2],
      [left, d / 2],
    ),
    detail: [
      line(
        [left + ARM, front],
        [left + ARM, back],
        [right - ARM, back],
        [right - ARM, front],
      ),
      line([chaise, back], [chaise, front]),
      line([(chaise + right - ARM) / 2, back], [(chaise + right - ARM) / 2, front]),
    ].join(''),
  };
};
export const table: DrawSymbol = (w, d) => {
  const edge = Math.min(0.06, w / 8, d / 8);
  return {
    material: 'wood',
    body: rect(whole(w, d), 0.04),
    detail: rect([-w / 2 + edge, -d / 2 + edge, w - edge * 2, d - edge * 2], 0.02),
  };
};
export const chair: DrawSymbol = (w, d) => ({
  body: rect(whole(w, d), Math.min(w, d) * 0.18),
  detail: line([-w * 0.42, -d * 0.28], [w * 0.42, -d * 0.28]),
});
function seat([x, y]: [number, number], size: number, facing: 1 | -1): PathPair {
  return {
    body: rect([x - size / 2, y - size / 2, size, size], size * 0.18),
    detail: line(
      [x - size * 0.42, y - facing * size * 0.28],
      [x + size * 0.42, y - facing * size * 0.28],
    ),
  };
}
type PathPair = ReturnType<DrawSymbol>;
function merge(...parts: PathPair[]): PathPair {
  return {
    body: parts.map((p) => p.body).join(''),
    detail: parts.map((p) => p.detail).join(''),
    top: parts.map((p) => p.top ?? '').join(''),
  };
}
/** Table with chairs along both long sides. The chairs are inside the footprint. */
export const diningSet: DrawSymbol = (w, d) => {
  const size = Math.min(0.5, d * 0.24);
  const places = [-w / 2, ...cuts(w, 0.72, 5), w / 2];
  const centres = places.slice(1).map((x, i) => (x + (places[i] ?? x)) / 2);
  const row = d / 2 - size / 2;
  const top = d - size * 1.3;
  return merge(
    ...centres.flatMap((x) => [seat([x, -row], size, 1), seat([x, row], size, -1)]),
    { body: '', detail: '', top: rect([-w / 2, -top / 2, w, top], 0.04) },
  );
};
/** Small table with one chair at each end. */
export const bistroSet: DrawSymbol = (w, d) => {
  const size = Math.min(w * 0.72, d * 0.3);
  const end = d / 2 - size / 2;
  const top = d * 0.36;
  return merge(seat([0, -end], size, 1), seat([0, end], size, -1), {
    body: '',
    detail: '',
    top: rect([-w / 2, -top / 2, w, top], 0.03),
  });
};
/** Four easy chairs around a low table. */
export const loungeSet: DrawSymbol = (w, d) => {
  const size = Math.min(w * 0.31, d * 0.36);
  const [x, y] = [w / 2 - size / 2, d / 2 - size / 2];
  return merge(
    seat([-x, -y], size, 1),
    seat([x, -y], size, 1),
    seat([-x, y], size, -1),
    seat([x, y], size, -1),
    {
      body: '',
      detail: '',
      top: rect([-w * 0.16, -d * 0.16, w * 0.32, d * 0.32], 0.04),
    },
  );
};
export const stools: DrawSymbol = (w, d) => {
  const edges = [-w / 2, ...cuts(w, 0.6, 6), w / 2];
  const radius = Math.min(d, w / (edges.length - 1)) / 2;
  const centres = edges.slice(1).map((x, i) => (x + (edges[i] ?? x)) / 2);
  return {
    body: centres.map((x) => oval([x, 0], radius)).join(''),
    detail: centres.map((x) => oval([x, 0], radius * 0.72)).join(''),
  };
};
/** Doors open towards the front; a deep cabinet stands against its left side instead. */
export const cabinet: DrawSymbol = (w, d) => {
  const turned = d > w;
  const front = turned ? w / 2 - 0.05 : d / 2 - 0.05;
  const joints = cuts(turned ? d : w, 0.6, 6);
  return {
    material: 'wood',
    body: rect(whole(w, d)),
    detail: turned
      ? line([front, -d / 2], [front, d / 2]) +
        joints.map((y) => line([-w / 2, y], [front, y])).join('')
      : line([-w / 2, front], [w / 2, front]) +
        joints.map((x) => line([x, -d / 2], [x, front])).join(''),
  };
};
/** Stone top over a run of drawers: only the front edge and the unit joints show. */
export const worktop: DrawSymbol = (w, d) => ({
  material: 'stone',
  body: rect(whole(w, d)),
  detail:
    line([-w / 2, d / 2 - 0.06], [w / 2, d / 2 - 0.06]) +
    cuts(w, 0.6, 6)
      .map((x) => line([x, d / 2 - 0.06], [x, d / 2]))
      .join(''),
});
export const plainObject: DrawSymbol = (w, d) => ({
  body: rect(whole(w, d), 0.03),
  detail: '',
});
