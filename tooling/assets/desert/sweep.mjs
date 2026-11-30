import { add, cross, norm, scale, sub } from './vec.mjs';
import { stitchRings, vertex } from './mesh.mjs';

function frame(path, t) {
  const e = 0.002;
  const T = norm(sub(path(Math.min(1, t + e)), path(Math.max(0, t - e))));
  const ref = Math.abs(T[2]) > 0.85 ? [1, 0, 0] : [0, 0, 1];
  const N = norm(cross(ref, T));
  return { T, N, B: cross(T, N) };
}
/**
 * Sweep a ribbed cross-section along `path(t)`.
 * radius(t) -> metres; color(t, a, ridge) -> linear rgb. `ridge` is 0 in a
 * valley and 1 on a rib crest so skin colour can follow the pleats.
 */
function ring(mesh, spec, t) {
  const { path, radius, color, ribs, depth, sides } = spec;
  const f = frame(path, t);
  const c = path(t);
  for (let k = 0; k < sides; k += 1) {
    const a = (k / sides) * Math.PI * 2;
    const ridge = (0.5 + 0.5 * Math.cos(ribs * a)) ** 0.6;
    const r = radius(t) * (1 - depth * (1 - ridge));
    const o = add(scale(f.N, Math.cos(a) * r), scale(f.B, Math.sin(a) * r));
    vertex(mesh, add(c, o), color(t, a, ridge));
  }
}
export function sweepRibbed(mesh, spec) {
  const { rings, sides } = spec;
  const start = mesh.pos.length / 3;
  for (let j = 0; j <= rings; j += 1) ring(mesh, spec, j / rings);
  for (let j = 0; j < rings; j += 1)
    stitchRings(mesh, start + j * sides, start + (j + 1) * sides, sides);
  return { start, sides, rings };
}
/** Rounded growing-tip taper: 1 until `from`, then a quarter-ellipse to 0. */
export function capTaper(t, from) {
  if (t <= from) return 1;
  const u = (t - from) / (1 - from);
  return Math.sqrt(Math.max(0, 1 - u * u));
}
