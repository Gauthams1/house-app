import { bezier, mix, rng, srgbToLinear } from './vec.mjs';
import { createMesh, spine } from './mesh.mjs';
import { capTaper, sweepRibbed } from './sweep.mjs';

const SKIN = [srgbToLinear(0x2f4a2a), srgbToLinear(0x587a47), srgbToLinear(0x6f8f68)];
const SPINE = [srgbToLinear(0xb9a98a), srgbToLinear(0xe8ddc4)];

function skin(rand) {
  return (t, a, ridge) => {
    const wax = 0.5 + 0.5 * Math.sin(t * 40 + a * 3);
    const base = mix(SKIN[0], SKIN[1], ridge * 0.85 + rand() * 0.12);
    return mix(base, SKIN[2], wax * 0.18 * ridge);
  };
}
function addSpines(mesh, body, spec, rand) {
  const { start, sides, rings } = body;
  const step = Math.max(2, Math.floor(rings / 55));
  for (let j = 4; j < rings; j += step) {
    for (let k = 0; k < sides; k += spec.ribs ? Math.round(sides / spec.ribs) : 4) {
      const i = (start + j * sides + k) * 3;
      const p = [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]];
      tuft(mesh, p, rand, spec.spineLen);
    }
  }
}
function tuft(mesh, p, rand, len) {
  for (let s = 0; s < 6; s += 1) {
    const a = rand() * Math.PI * 2;
    const tip = [
      p[0] + Math.cos(a) * len * 0.5,
      p[1] + (rand() - 0.5) * len,
      p[2] + Math.sin(a) * len * 0.5,
    ];
    spine(mesh, p, tip, { radius: 0.0012, colors: SPINE });
  }
}
function column(mesh, spec, rand, path) {
  return sweepRibbed(mesh, {
    path,
    radius: (t) =>
      spec.radius * capTaper(t, 0.93) * (1 + (t < 0.04 ? (0.04 - t) * 4 : 0)),
    color: skin(rand),
    rings: spec.lod ? 60 : spec.rings,
    ribs: spec.ribs,
    depth: 0.22,
    sides: spec.ribs * (spec.lod ? 2 : 4),
  });
}
function arm(mesh, spec, rand, side) {
  const az = spec.az;
  const rot = (q) => [
    q[0] * Math.cos(az) + q[2] * Math.sin(az),
    q[1],
    -q[0] * Math.sin(az) + q[2] * Math.cos(az),
  ];
  const r = spec.radius;
  const p = [
    [side * r * 0.2, spec.y, 0],
    [side * (r + spec.reach * 0.8), spec.y - 0.1, 0],
    [side * (r + spec.reach), spec.y + 0.2, 0],
    [side * (r + spec.reach), spec.y + spec.rise, 0],
  ];
  const body = sweepRibbed(mesh, {
    path: (t) => rot(bezier(p, t)),
    radius: (t) => r * 0.62 * capTaper(t, 0.9),
    color: skin(rand),
    rings: spec.lod ? 24 : 90,
    ribs: 14,
    depth: 0.2,
    sides: spec.lod ? 28 : 56,
  });
  if (!spec.lod) addSpines(mesh, body, { ribs: 14, spineLen: 0.028 }, rand);
}
const ARMS = [
  { y: 0.45, reach: 0.85, rise: 0.34, az: 0.5 },
  { y: 0.6, reach: 0.7, rise: 0.26, az: 2.4 },
  { y: 0.35, reach: 0.55, rise: 0.2, az: 4.3 },
];
/** A mature saguaro: ribbed trunk, rounded crown, three arms, spine clusters. */
export function buildSaguaro(options) {
  const rand = rng(options.seed);
  const mesh = createMesh();
  const spec = { radius: 0.3, ribs: 18, rings: 220, spineLen: 0.032, lod: options.lod };
  const lean = (rand() - 0.5) * 0.25;
  const h = options.height;
  const trunk = column(mesh, spec, rand, (t) => [lean * t * t * h, -0.05 + t * h, 0]);
  if (!options.lod) addSpines(mesh, trunk, spec, rand);
  for (const a of ARMS)
    arm(mesh, { ...spec, ...a, y: h * a.y, rise: h * a.rise }, rand, 1);
  return mesh;
}
