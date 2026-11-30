import { bezier } from './vec.mjs';

/**
 * Leaf in the vertical plane at azimuth `az`, rising then arching outward.
 * `lift` is the initial elevation (0 flat, 1 vertical) and `len` metres.
 */
export function arch(base, az, shape) {
  const { len, lift, droop } = shape;
  const r = [Math.cos(az), 0, Math.sin(az)];
  const up = lift;
  const out = Math.sqrt(1 - up * up);
  const pt = (d, h) => [base[0] + r[0] * d, base[1] + h, base[2] + r[2] * d];
  const ctrl = [
    pt(0, 0),
    pt(out * len * 0.35, up * len * 0.35),
    pt(out * len * 0.75, up * len * 0.6 - droop * len * 0.1),
    pt(out * len * 0.95 + droop * len * 0.1, up * len * 0.7 - droop * len * 0.4),
  ];
  return { path: (s) => bezier(ctrl, s), side: [-r[2], 0, r[0]] };
}
