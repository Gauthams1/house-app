import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { UNITS } from '../plan-camera';
import { outlinePoints } from './outline-points';
import { castShadow, objectShadow } from './shadow';
const square: Point[] = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 1, y: 1 },
  { x: 0, y: 1 },
];
const area = (shape: Point[]): number =>
  shape.reduce((sum, a, i) => {
    const b = shape[(i + 1) % shape.length] ?? a;
    return sum + (a.x * b.y - b.x * a.y) / 2;
  }, 0);
/** Whether a point in metres is filled, counting turns as a nonzero fill does. */
function shaded(path: string, x: number, y: number): boolean {
  const turns = outlinePoints(path).reduce((sum, shape) => {
    const [px, py] = [x * UNITS, y * UNITS];
    return (
      sum +
      shape.reduce((n, a, i) => {
        const b = shape[(i + 1) % shape.length] ?? a;
        const side = (b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y);
        if (a.y <= py && b.y > py && side > 0) return n + 1;
        return a.y > py && b.y <= py && side < 0 ? n - 1 : n;
      }, 0)
    );
  }, 0);
  return turns !== 0;
}
const object = (over: Partial<Element>): Element => ({
  id: 'F1',
  name: 'Coffee table',
  kind: 'furniture',
  x: 0,
  y: 0,
  width: 2,
  depth: 1,
  rotation: 0,
  height: 1,
  material: 'stone',
  ...over,
});

it('throws a shadow right and down, 0.22 m for every metre of height', () => {
  const path = castShadow(square, 1);
  for (const [x, y] of [
    [0.5, 0.5],
    [1.2, 1.2],
    [1.1, 0.5],
    [0.5, 1.1],
  ] as const)
    expect(shaded(path, x, y)).toBe(true);
  for (const [x, y] of [
    [-0.05, 0.5],
    [1.23, 1.23],
    [1.15, 0.05],
    [0.05, 1.15],
  ] as const)
    expect(shaded(path, x, y)).toBe(false);
});
it('runs every piece the same way round, so overlaps never cancel out', () => {
  const sofa = object({ name: 'x', assetId: 'FUR-001', width: 3.12, depth: 1.76 });
  for (const path of [castShadow(square, 1), objectShadow(sofa)])
    for (const shape of outlinePoints(path)) expect(area(shape)).toBeGreaterThan(0);
});
it('follows the real outline, so the notch of an L-shaped sofa stays lit', () => {
  const sofa = object({ name: 'x', assetId: 'FUR-001', width: 3, depth: 2, height: 0.5 });
  const path = objectShadow(sofa);
  expect(shaded(path, 1, 0.9)).toBe(false);
  expect(shaded(path, -1, 0.9)).toBe(true);
  expect(shaded(path, 1, 0.25)).toBe(true);
});
it('turns with the object but keeps the sun where it is', () => {
  const turned = objectShadow(object({ rotation: 90 }));
  expect(shaded(turned, 0.6, 0.5)).toBe(true);
  expect(shaded(turned, -0.6, 0.5)).toBe(false);
  expect(shaded(turned, 0.1, 1.1)).toBe(true);
});
it('cuts tall things at the height of the plan', () => {
  const tall = objectShadow(object({ height: 2.5 }));
  expect(shaded(tall, 1.25, 0.5)).toBe(true);
  expect(shaded(tall, 1.3, 0.75)).toBe(false);
});
it('reads round corners and ovals back as points on the curve', () => {
  const [oval = []] = outlinePoints('M-50 0A50 50 0 0 1 50 0A50 50 0 0 1 -50 0z');
  expect(oval.length).toBeGreaterThan(12);
  for (const p of oval) expect(Math.hypot(p.x, p.y)).toBeCloseTo(50, 5);
  expect(Math.max(...oval.map((p) => p.y))).toBeGreaterThan(48);
  expect(Math.min(...oval.map((p) => p.y))).toBeLessThan(-48);
});
