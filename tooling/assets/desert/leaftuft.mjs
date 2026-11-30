import { add, cross, norm, scale } from './vec.mjs';
import { blade } from './blade.mjs';

/** Small flat leaf at point p growing along unit direction dir. */
export function leafAt(mesh, p, dir, size) {
  const raw = cross(dir, [0, 1, 0]);
  const side = Math.hypot(raw[0], raw[1], raw[2]) < 0.05 ? [1, 0, 0] : norm(raw);
  const tip = add(p, scale(dir, size.len));
  blade(mesh, {
    path: (s) => add(p, scale(add(tip, scale(p, -1)), s)),
    side,
    width: (s) => size.half * Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.1)),
    lengthSteps: 2,
    widthSteps: 1,
    cup: 0,
    soft: size.soft,
    color: size.color,
  });
}
