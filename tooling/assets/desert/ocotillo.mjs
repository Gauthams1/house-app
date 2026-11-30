import { leafAt } from './leaftuft.mjs';
import { createMesh, spine } from './mesh.mjs';
import { sweepRibbed } from './sweep.mjs';
import { bezier, mix, norm, rng, srgbToLinear, sub } from './vec.mjs';

const WOOD = [0x4f4a35, 0x8a8467].map(srgbToLinear);
const LEAF = [0x5f8a2e, 0x8fb24a].map(srgbToLinear);
const BLOOM = srgbToLinear(0xd8392a);

function caneCurve(rand, i, n) {
  const a = (i / n) * Math.PI * 2 + rand() * 0.5;
  const reach = 0.5 + rand() * 0.9;
  const h = 3.1 + rand() * 1.5;
  const c = (d, y) => [Math.cos(a) * d, y, Math.sin(a) * d];
  return [c(0.05, 0), c(reach * 0.25, h * 0.4), c(reach * 0.7, h * 0.75), c(reach, h)];
}
function leaves(mesh, rand, pts, lod) {
  for (let t = 0.15; t < 0.97; t += lod ? 0.1 : 0.03) {
    const p = bezier(pts, t);
    const dir = norm(sub(bezier(pts, Math.min(1, t + 0.01)), p));
    for (let k = 0; k < 3; k += 1) {
      const a = rand() * Math.PI * 2;
      const out = norm([
        dir[0] + Math.cos(a) * 1.4,
        dir[1] * 0.4,
        dir[2] + Math.sin(a) * 1.4,
      ]);
      leafAt(mesh, p, out, {
        len: 0.06 + rand() * 0.03,
        half: 0.012,
        soft: 0.75,
        color: (s) => mix(LEAF[0], LEAF[1], s),
      });
    }
  }
}
function thorns(mesh, rand, pts) {
  for (let t = 0.06; t < 0.97; t += 0.035) {
    const p = bezier(pts, t);
    const a = rand() * Math.PI * 2;
    const tip = [p[0] + Math.cos(a) * 0.03, p[1] + 0.004, p[2] + Math.sin(a) * 0.03];
    spine(mesh, p, tip, { radius: 0.0025, colors: WOOD });
  }
}
function blooms(mesh, rand, pts) {
  const tip = pts[3];
  for (let k = 0; k < 14; k += 1) {
    const a = rand() * Math.PI * 2;
    const reach = 0.05 + rand() * 0.04;
    const to = [
      tip[0] + Math.cos(a) * reach * 0.5,
      tip[1] + 0.05 + rand() * 0.14,
      tip[2] + Math.sin(a) * reach * 0.5,
    ];
    spine(mesh, [tip[0], tip[1] - 0.02, tip[2]], to, {
      radius: 0.011,
      colors: [BLOOM, BLOOM],
    });
  }
}
function cane(mesh, rand, pts, lod) {
  sweepRibbed(mesh, {
    path: (t) => bezier(pts, t),
    radius: (t) => 0.02 * (1 - 0.8 * t),
    color: (t, a, ridge) =>
      mix(WOOD[0], WOOD[1], (0.5 + 0.5 * Math.sin(t * 70)) * 0.5 + ridge * 0.1),
    rings: lod ? 10 : 36,
    ribs: 3,
    depth: 0,
    sides: lod ? 5 : 7,
  });
  if (!lod) thorns(mesh, rand, pts);
  leaves(mesh, rand, pts, lod);
  blooms(mesh, rand, pts);
}
/** Ocotillo: whip-like canes with thorns, small leaves and red flower tips. */
export function buildOcotillo({ lod }) {
  const rand = rng(33);
  const mesh = createMesh();
  const n = lod ? 9 : 15;
  for (let i = 0; i < n; i += 1) cane(mesh, rand, caneCurve(rand, i, n), lod);
  return mesh;
}
