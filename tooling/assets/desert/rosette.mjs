import { blade } from './blade.mjs';
import { arch } from './leafdir.mjs';
import { spine } from './mesh.mjs';
import { add, mix, scale } from './vec.mjs';

const GOLDEN = 2.39996323;

function leafSpec(spec, i) {
  const f = i / spec.count;
  const az = i * GOLDEN;
  const shape = {
    len: spec.len * (0.55 + 0.45 * f ** 0.6),
    lift: spec.liftIn + (spec.liftOut - spec.liftIn) * f ** 0.8,
    droop: spec.droop * f,
  };
  return { ...arch(spec.base, az, shape), shape };
}
function colorOf(spec, f) {
  return (s, u) => {
    const rib = Math.max(0, 1 - Math.abs(u) * 5) * 0.25;
    const body = mix(spec.palette[0], spec.palette[1], Math.abs(u) ** 1.5);
    const tip = s > 0.96 ? mix(body, spec.palette[2], (s - 0.96) * 25) : body;
    return mix(tip, spec.palette[3], rib + f * 0.1);
  };
}
function teeth(mesh, frames, spec) {
  if (!spec.teeth) return;
  frames.forEach((fr, i) => {
    if (i % spec.teeth !== 0 || i === 0) return;
    [-1, 1].forEach((side) => {
      const base = add(fr.c, scale(fr.W, side * fr.w));
      const tip = add(add(base, scale(fr.W, side * 0.012)), scale(fr.T, 0.008));
      spine(mesh, base, tip, {
        radius: 0.0035,
        colors: [spec.palette[2], spec.palette[2]],
      });
    });
  });
}
function tip(mesh, frames, spec) {
  const last = frames[frames.length - 1];
  spine(mesh, last.c, add(last.c, scale(last.T, spec.tipLen)), {
    radius: 0.005,
    colors: [spec.palette[2], spec.palette[2]],
  });
}
/** Radial rosette of cupped blades in a golden-angle spiral (agave, yucca). */
export function rosette(mesh, spec) {
  for (let i = 0; i < spec.count; i += 1) {
    const l = leafSpec(spec, i);
    const frames = blade(mesh, {
      path: l.path,
      side: l.side,
      width: (s) =>
        spec.half *
        Math.sin(Math.PI * s ** spec.baseBias) ** spec.sharp *
        (l.shape.len / spec.len),
      lengthSteps: spec.steps[0],
      widthSteps: spec.steps[1],
      cup: spec.cup,
      soft: spec.soft,
      color: colorOf(spec, i / spec.count),
    });
    teeth(mesh, frames, spec);
    tip(mesh, frames, spec);
  }
}
