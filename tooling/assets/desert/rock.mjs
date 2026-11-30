import { createMesh, stitchRings, triangle, vertex } from './mesh.mjs';
import { mix, rng, srgbToLinear } from './vec.mjs';

const STONE = [0x6b5a4a, 0xb59a78].map(srgbToLinear);
const RINGS = 18;
const SIDES = 28;

function lumps(rand) {
  return Array.from({ length: 5 }, () => ({
    kx: 1 + Math.floor(rand() * 3),
    kz: 1 + Math.floor(rand() * 3),
    ky: 1 + Math.floor(rand() * 2),
    phase: rand() * Math.PI * 2,
    amp: 0.05 + rand() * 0.09,
  }));
}
function surface(spec, lobes, theta, phi) {
  const bump = lobes.reduce(
    (sum, l) =>
      sum + l.amp * Math.sin(l.kx * theta + l.kz * phi * 2 + l.ky * phi + l.phase),
    0,
  );
  const r = 1 + bump;
  const [sx, sy, sz] = spec.scale;
  const y = Math.cos(phi) * r * sy;
  return [
    Math.sin(phi) * Math.cos(theta) * r * sx,
    Math.max(y, -spec.flat * sy),
    Math.sin(phi) * Math.sin(theta) * r * sz,
  ];
}
function tone(p, height, rand) {
  const t = Math.min(1, Math.max(0, p[1] / height + 0.5));
  return mix(STONE[0], STONE[1], 0.25 + 0.55 * t + (rand() - 0.5) * 0.12);
}
function ringVertices(mesh, spec, lobes, rand) {
  const height = spec.scale[1];
  for (let j = 1; j < RINGS; j += 1) {
    for (let k = 0; k < SIDES; k += 1) {
      const p = surface(spec, lobes, (k / SIDES) * Math.PI * 2, (j / RINGS) * Math.PI);
      vertex(mesh, [p[0], p[1] + height * spec.flat, p[2]], tone(p, height, rand));
    }
  }
}
function caps(mesh, top, bottom) {
  const last = 1 + (RINGS - 2) * SIDES;
  for (let k = 0; k < SIDES; k += 1) {
    triangle(mesh, top, 1 + ((k + 1) % SIDES), 1 + k);
    triangle(mesh, bottom, last + k, last + ((k + 1) % SIDES));
  }
}
/** Faceted weathered boulder: lumpy ellipsoid with a flat bedded base. */
export function buildRock(spec) {
  const rand = rng(spec.seed);
  const lobes = lumps(rand);
  const mesh = createMesh();
  const top = vertex(mesh, [0, spec.scale[1] * (1 + spec.flat), 0], STONE[1]);
  ringVertices(mesh, spec, lobes, rand);
  const bottom = vertex(mesh, [0, 0, 0], STONE[0]);
  caps(mesh, top, bottom);
  for (let j = 0; j < RINGS - 2; j += 1)
    stitchRings(mesh, 1 + j * SIDES, 1 + (j + 1) * SIDES, SIDES);
  return mesh;
}
