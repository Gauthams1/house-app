import { blade } from './blade.mjs';
import { arch } from './leafdir.mjs';
import { createMesh } from './mesh.mjs';
import { mix, rng, srgbToLinear } from './vec.mjs';

const C = [0x8f9a5a, 0xc9b87c, 0xd9a3b0].map(srgbToLinear);

function leafBlade(mesh, rand, lod, i) {
  const az = rand() * Math.PI * 2;
  const len = 0.6 + rand() * 0.5;
  const a = arch([0, 0, 0], az, { len, lift: 0.82 - rand() * 0.25, droop: 0.9 });
  blade(mesh, {
    ...a,
    width: (s) => 0.005 * (1 - s) ** 0.6 + 0.0006,
    lengthSteps: lod ? 4 : 10,
    widthSteps: 1,
    cup: 0.2,
    soft: 0.7,
    color: (s) => mix(C[0], C[1], s * 0.8 + (i % 7) * 0.02),
  });
}
function plume(mesh, rand, lod) {
  const az = rand() * Math.PI * 2;
  const len = 0.9 + rand() * 0.4;
  const a = arch([0, 0, 0], az, { len, lift: 0.9, droop: 0.15 });
  blade(mesh, {
    ...a,
    width: (s) =>
      s < 0.68 ? 0.0016 : 0.034 * Math.sin(((s - 0.68) / 0.32) * Math.PI) ** 0.7 + 0.0016,
    lengthSteps: lod ? 6 : 16,
    widthSteps: 1,
    cup: 0,
    soft: 0.7,
    color: (s) => mix(C[1], C[2], Math.max(0, (s - 0.66) * 3)),
  });
}
/** Muhly-style ornamental grass: arching blades with pink seed plumes. */
export function buildGrass({ lod }) {
  const rand = rng(21);
  const mesh = createMesh();
  const blades = lod ? 40 : 130;
  for (let i = 0; i < blades; i += 1) leafBlade(mesh, rand, lod, i);
  for (let i = 0; i < (lod ? 14 : 38); i += 1) plume(mesh, rand, lod);
  return mesh;
}
