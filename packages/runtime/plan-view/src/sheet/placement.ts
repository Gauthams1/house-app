import type { Box } from '@house/project-model';
import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
/** Where a drawing lies on the paper: moved, turned and scaled to millimetres. */
export interface Placement {
  /** Place of the drawing's own origin, in millimetres. */
  x: number;
  y: number;
  /** Degrees, clockwise. */
  angle: number;
  /** Millimetres for one metre. */
  scale: number;
}
/** A thousandth of a millimetre is finer than any plotter. */
export function mm(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}
/** Paper position of a point given in metres. */
export function onPaper(place: Placement, point: Point): Point {
  const angle = (place.angle * Math.PI) / 180;
  const [x, y] = [point.x * place.scale, point.y * place.scale];
  return {
    x: place.x + x * Math.cos(angle) - y * Math.sin(angle),
    y: place.y + x * Math.sin(angle) + y * Math.cos(angle),
  };
}
const steps = /(\w+)\(([^)]*)\)/g;
/** Goes one group deeper: reads the `translate` and `rotate` of an SVG transform. */
export function inside(place: Placement, transform: string): Placement {
  return [...transform.matchAll(steps)].reduce((at, [, name, text = '']): Placement => {
    const [x = 0, y = 0] = numbers(text);
    if (name === 'rotate') return { ...at, angle: at.angle + x };
    return { ...at, ...onPaper(at, { x: x / UNITS, y: y / UNITS }) };
  }, place);
}
/** One command of a path in drawing units, with absolute points. */
interface Step {
  command: 'M' | 'L' | 'Q' | 'A' | 'z';
  points: Point[];
  /** Radii, tilt and flags of an arc. */
  arc?: number[];
}
type Read = (n: number[], at: Point) => Step;
const point = ([x = 0, y = 0]: number[], from: Point = { x: 0, y: 0 }): Point => ({
  x: from.x + x,
  y: from.y + y,
});
const line = (to: Point): Step => ({ command: 'L', points: [to] });
const arc = (n: number[], from?: Point): Step => ({
  command: 'A',
  points: [point(n.slice(5), from)],
  arc: n.slice(0, 5),
});
/** Every command the plan's own shapes and symbols are written with. */
const readers: Record<string, Read> = {
  M: (n) => ({ command: 'M', points: [point(n)] }),
  L: (n) => line(point(n)),
  l: (n, at) => line(point(n, at)),
  H: ([x = 0], at) => line({ x, y: at.y }),
  h: ([x = 0], at) => line({ x: at.x + x, y: at.y }),
  V: ([y = 0], at) => line({ x: at.x, y }),
  v: ([y = 0], at) => line({ x: at.x, y: at.y + y }),
  Q: (n) => ({ command: 'Q', points: [point(n), point(n.slice(2))] }),
  A: (n) => arc(n),
  a: (n, at) => arc(n, at),
  z: () => ({ command: 'z', points: [] }),
};
export function pathSteps(d: string): Step[] {
  let at: Point = { x: 0, y: 0 };
  // The letter e belongs to numbers such as 1e-7.
  return [...d.matchAll(/([a-df-z])([^a-df-z]*)/gi)].map(([, name = '', text = '']) => {
    const read = readers[name];
    if (!read) throw new Error(`The sheet cannot draw the path command ${name}`);
    const step = read(numbers(text), at);
    at = step.points.at(-1) ?? at;
    return step;
  });
}
function numbers(text: string): number[] {
  return [...text.matchAll(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)].map(([n]) => Number(n));
}
/** Moves a path from drawing units to millimetres. Curves stay curves. */
export function placePath(d: string, place: Placement): string {
  const written = (p: Point): string => {
    const at = onPaper(place, { x: p.x / UNITS, y: p.y / UNITS });
    return `${mm(at.x)} ${mm(at.y)}`;
  };
  return pathSteps(d)
    .map(({ command, points, arc: shape }) => {
      const [rx = 0, ry = 0, tilt = 0, ...flags] = shape ?? [];
      const radii = [rx, ry].map((r) => mm((r * place.scale) / UNITS));
      const bend = shape && [...radii, mm(tilt + place.angle), ...flags];
      return command + [...(bend ?? []), ...points.map(written)].join(' ');
    })
    .join('');
}
export function boxCorners({ x, y, right, bottom }: Box): Point[] {
  return [
    { x, y },
    { x: right, y },
    { x: right, y: bottom },
    { x, y: bottom },
  ];
}
export function boxPath(box: Box): string {
  return `M${boxCorners(box)
    .map((c) => `${mm(c.x)} ${mm(c.y)}`)
    .join('L')}z`;
}
