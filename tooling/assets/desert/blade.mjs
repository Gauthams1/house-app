import { add, cross, norm, scale, sub } from './vec.mjs';
import { mirrorTriangles, triangle, vertex } from './mesh.mjs';

/** Local frame of a leaf at parameter s: T along the blade, W across, N cupped-up. */
export function bladeFrame(spec, s) {
  const e = 0.003;
  const T = norm(sub(spec.path(Math.min(1, s + e)), spec.path(Math.max(0, s - e))));
  const W = spec.side;
  return { c: spec.path(s), T, W, N: norm(cross(W, T)), w: spec.width(s) };
}
/** Leaf normal blended toward world up so foliage never goes dark from behind. */
export function softNormal(f, bias) {
  return norm([f.N[0] * (1 - bias), f.N[1] * (1 - bias) + bias, f.N[2] * (1 - bias)]);
}
function rowPoint(f, u, cup) {
  const across = scale(f.W, u * f.w);
  const lift = scale(f.N, cup * u * u * f.w);
  return add(f.c, add(across, lift));
}
function gridVertices(mesh, spec) {
  const frames = [];
  for (let i = 0; i <= spec.lengthSteps; i += 1) {
    const s = i / spec.lengthSteps;
    const f = bladeFrame(spec, s);
    frames.push(f);
    for (let k = 0; k <= spec.widthSteps; k += 1) {
      const u = (k / spec.widthSteps) * 2 - 1;
      const v = vertex(mesh, rowPoint(f, u, spec.cup), spec.color(s, u));
      if (spec.soft !== undefined) mesh.soft.set(v, softNormal(f, spec.soft));
    }
  }
  return frames;
}
function gridFaces(mesh, spec, start) {
  const row = spec.widthSteps + 1;
  for (let i = 0; i < spec.lengthSteps; i += 1) {
    for (let k = 0; k < spec.widthSteps; k += 1) {
      const a = start + i * row + k;
      triangle(mesh, a, a + 1, a + row + 1);
      triangle(mesh, a, a + row + 1, a + row);
    }
  }
}
/**
 * Curved, cupped leaf blade. width(s) is the half-width in metres; colour(s, u)
 * returns linear rgb with u in [-1, 1] across the blade. Returns its frames so
 * callers can attach teeth, spines or tips.
 */
export function blade(mesh, spec) {
  const start = mesh.pos.length / 3;
  const idxStart = mesh.idx.length;
  const frames = gridVertices(mesh, spec);
  gridFaces(mesh, spec, start);
  if (spec.soft !== undefined) mirrorTriangles(mesh, idxStart);
  return frames;
}
