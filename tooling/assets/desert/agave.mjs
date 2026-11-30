import { createMesh } from './mesh.mjs';
import { rosette } from './rosette.mjs';
import { srgbToLinear } from './vec.mjs';

/** Blue-green agave rosette with serrated margins and a dark terminal spine. */
export function buildAgave({ lod }) {
  const mesh = createMesh();
  rosette(mesh, {
    base: [0, 0.04, 0],
    count: lod ? 28 : 52,
    len: 0.85,
    half: 0.085,
    liftIn: 0.96,
    liftOut: 0.12,
    droop: 0.5,
    cup: 0.35,
    baseBias: 0.72,
    sharp: 0.7,
    steps: lod ? [8, 2] : [22, 6],
    teeth: lod ? 0 : 2,
    tipLen: 0.06,
    palette: [0x7da595, 0x4f7f72, 0x4a3224, 0xa9c4b3].map(srgbToLinear),
  });
  return mesh;
}
