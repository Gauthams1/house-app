import { cross, norm, sub } from './vec.mjs';

export function createMesh() {
  return { pos: [], col: [], idx: [], soft: new Map() };
}
export function vertex(mesh, p, c) {
  mesh.pos.push(p[0], p[1], p[2]);
  mesh.col.push(c[0], c[1], c[2]);
  return mesh.pos.length / 3 - 1;
}
export function triangle(mesh, a, b, c) {
  mesh.idx.push(a, b, c);
}
/** Quad grid between ring `r0` and `r1`, each `n` vertices, wrapping around. */
export function stitchRings(mesh, r0, r1, n) {
  for (let k = 0; k < n; k += 1) {
    const k2 = (k + 1) % n;
    triangle(mesh, r0 + k, r1 + k2, r1 + k);
    triangle(mesh, r0 + k, r0 + k2, r1 + k2);
  }
}
/** Thin cone (3 sides) from base point toward tip: a spine or leaf barb. */
export function spine(mesh, base, tip, style) {
  const { radius, colors } = style;
  const axis = norm(sub(tip, base));
  const side = norm(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const up = cross(axis, side);
  const ring = [0, 1, 2].map((k) => {
    const a = (k / 3) * Math.PI * 2;
    const o = [0, 1, 2].map(
      (d) => (side[d] * Math.cos(a) + up[d] * Math.sin(a)) * radius,
    );
    return vertex(mesh, [base[0] + o[0], base[1] + o[1], base[2] + o[2]], colors[0]);
  });
  const t = vertex(mesh, tip, colors[1]);
  ring.forEach((v, k) => triangle(mesh, v, ring[(k + 1) % 3], t));
}
/** Duplicate triangles from index `from` with reversed winding so both sides draw. */
export function mirrorTriangles(mesh, from) {
  const end = mesh.idx.length;
  for (let t = from; t < end; t += 3)
    mesh.idx.push(mesh.idx[t], mesh.idx[t + 2], mesh.idx[t + 1]);
}
/** Area-weighted smooth normals from the index buffer. */
export function computeNormals(mesh) {
  const n = new Array(mesh.pos.length).fill(0);
  const P = (i) => [mesh.pos[i * 3], mesh.pos[i * 3 + 1], mesh.pos[i * 3 + 2]];
  for (let t = 0; t < mesh.idx.length; t += 3) {
    const [a, b, c] = [mesh.idx[t], mesh.idx[t + 1], mesh.idx[t + 2]];
    const f = cross(sub(P(b), P(a)), sub(P(c), P(a)));
    [a, b, c].forEach((i) => f.forEach((v, d) => (n[i * 3 + d] += v)));
  }
  const out = [];
  for (let i = 0; i < n.length; i += 3) out.push(...norm([n[i], n[i + 1], n[i + 2]]));
  mesh.soft.forEach((v, i) => out.splice(i * 3, 3, ...v));
  return out;
}
