import { createMesh } from './mesh.mjs';
import { rosette } from './rosette.mjs';
import { sweepRibbed } from './sweep.mjs';
import { mix, srgbToLinear } from './vec.mjs';

const BARK = [0x5b4a34, 0x7f6c4d].map(srgbToLinear);

function trunk(mesh, height, lod) {
  return sweepRibbed(mesh, {
    path: (t) => [0.03 * t, t * height, 0],
    radius: (t) => 0.09 * (1 - 0.35 * t),
    color: (t, a, ridge) => mix(BARK[0], BARK[1], ridge * 0.7),
    rings: lod ? 6 : 24,
    ribs: 6,
    depth: 0.18,
    sides: lod ? 12 : 24,
  });
}
/** Mojave yucca: short fibrous trunk under a crown of stiff dagger leaves. */
export function buildYucca({ lod }) {
  const mesh = createMesh();
  trunk(mesh, 0.55, lod);
  rosette(mesh, {
    base: [0.03, 0.52, 0],
    count: lod ? 40 : 96,
    len: 0.72,
    half: 0.024,
    liftIn: 0.99,
    liftOut: 0.18,
    droop: 0.12,
    cup: 0.6,
    soft: 0.65,
    baseBias: 0.4,
    sharp: 0.55,
    steps: lod ? [4, 1] : [14, 2],
    teeth: 0,
    tipLen: 0.05,
    palette: [0x8c9e72, 0x6d8460, 0x4a3b24, 0xb0bf94].map(srgbToLinear),
  });
  return mesh;
}
