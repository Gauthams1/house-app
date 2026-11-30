import { leafAt } from './leaftuft.mjs';
import { createMesh } from './mesh.mjs';
import { sweepRibbed } from './sweep.mjs';
import { add, bezier, mix, norm, rng, scale, srgbToLinear } from './vec.mjs';

const BARK = [0x4f6b34, 0x8fa860].map(srgbToLinear);
const LEAF = [0x6f8f2a, 0xb6c24a].map(srgbToLinear);

function limb(mesh, rand, spec) {
  const { from, dir, len, r } = spec;
  const wob = () => (rand() - 0.5) * 0.35 * len;
  const to = add(from, scale(dir, len));
  const pts = [
    from,
    add(add(from, scale(dir, len * 0.35)), [wob(), 0, wob()]),
    add(add(from, scale(dir, len * 0.7)), [wob(), 0, wob()]),
    to,
  ];
  sweepRibbed(mesh, {
    path: (t) => bezier(pts, t),
    radius: (t) => r * (1 - 0.35 * t),
    color: (t, a, ridge) => mix(BARK[0], BARK[1], ridge * 0.6 + rand() * 0.1),
    rings: spec.rings,
    ribs: 4,
    depth: 0.05,
    sides: spec.sides,
  });
  return pts[3];
}
function foliage(mesh, rand, centre, count) {
  for (let i = 0; i < count; i += 1) {
    const d = norm([rand() - 0.5, (rand() - 0.5) * 0.6, rand() - 0.5]);
    const p = add(centre, scale(d, 0.1 + rand() * 0.75));
    leafAt(mesh, p, norm([d[0], d[1] + 0.2, d[2]]), {
      len: 0.13,
      half: 0.022,
      soft: 0.75,
      color: (s) => mix(LEAF[0], LEAF[1], s),
    });
  }
}
function grow(mesh, rand, node, lod) {
  const { from, dir, len, r, depth } = node;
  const end = limb(mesh, rand, {
    from,
    dir,
    len,
    r,
    rings: lod ? 5 : 10,
    sides: lod ? 6 : 10,
  });
  if (depth === 0) return foliage(mesh, rand, end, lod ? 60 : 260);
  const kids = 2 + (rand() > 0.55 ? 1 : 0);
  for (let k = 0; k < kids; k += 1) {
    const a = rand() * Math.PI * 2;
    const nd = norm([
      dir[0] + Math.cos(a) * 0.7,
      dir[1] * 0.8 + 0.35,
      dir[2] + Math.sin(a) * 0.7,
    ]);
    grow(
      mesh,
      rand,
      { from: end, dir: nd, len: len * 0.7, r: r * 0.62, depth: depth - 1 },
      lod,
    );
  }
}
/** Blue palo verde: green-barked multi-trunk tree with a feathery canopy. */
export function buildPaloVerde({ lod }) {
  const rand = rng(8);
  const mesh = createMesh();
  const trunks = 3;
  for (let i = 0; i < trunks; i += 1) {
    const a = (i / trunks) * Math.PI * 2;
    const dir = norm([Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45]);
    grow(
      mesh,
      rand,
      {
        from: [Math.cos(a) * 0.08, -0.03, Math.sin(a) * 0.08],
        dir,
        len: 1.5,
        r: 0.11,
        depth: lod ? 2 : 3,
      },
      lod,
    );
  }
  return mesh;
}
