import { createMesh, spine } from './mesh.mjs';
import { sweepRibbed } from './sweep.mjs';
import { mix, rng, srgbToLinear } from './vec.mjs';

const SKIN = [0x35582c, 0x6f9a3e].map(srgbToLinear);
const GOLD = [0xb8902c, 0xf1d36a].map(srgbToLinear);

function body(mesh, R, lod) {
  const ribs = 21;
  return sweepRibbed(mesh, {
    path: (t) => [0, 0.02 + t * R * 2.3, 0],
    radius: (t) => R * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) + 0.002,
    color: (t, a, ridge) => mix(SKIN[0], SKIN[1], ridge * 0.9 * (0.6 + 0.4 * t)),
    rings: lod ? 20 : 64,
    ribs,
    depth: 0.28,
    sides: lod ? ribs * 2 : ribs * 4,
  });
}
function areoles(mesh, b, rand) {
  const per = b.sides / 21;
  for (let j = 6; j < b.rings - 3; j += 2) {
    for (let k = 0; k < b.sides; k += per) {
      const i = (b.start + j * b.sides + Math.round(k)) * 3;
      cluster(mesh, [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]], rand);
    }
  }
}
function cluster(mesh, p, rand) {
  const out = Math.hypot(p[0], p[2]) || 1;
  for (let s = 0; s < 9; s += 1) {
    const spread = (rand() - 0.5) * 0.05;
    const tip = [
      p[0] + (p[0] / out) * 0.05 + spread,
      p[1] + (rand() - 0.5) * 0.05,
      p[2] + (p[2] / out) * 0.05 + spread,
    ];
    spine(mesh, p, tip, { radius: 0.0018, colors: GOLD });
  }
}
/** Golden barrel cactus: 21 sharp ribs with golden spine clusters. */
export function buildBarrel({ lod }) {
  const rand = rng(5);
  const mesh = createMesh();
  const b = body(mesh, 0.32, lod);
  if (!lod) areoles(mesh, b, rand);
  return mesh;
}
