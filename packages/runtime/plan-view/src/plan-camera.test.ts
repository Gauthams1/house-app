import { expect, it } from 'vitest';
import { clampZoom, viewScale, viewTransform, zoomAt, ZOOM } from './plan-camera';
import type { PlanView } from './plan-camera';
const frame = { minX: 3, minY: 11, width: 16, depth: 12.5 };
const view = (over: Partial<PlanView> = {}): PlanView => ({
  size: { width: 1000, height: 760 },
  frame,
  zoom: 1,
  pan: { x: 0, y: 0 },
  ...over,
});
/** Where a point in metres lands on screen, read back from the SVG transform. */
function onScreen(v: PlanView, x: number, y: number): [number, number] {
  const [tx, ty, scale] = [...viewTransform(v).matchAll(/-?[\d.]+(?:e-?\d+)?/g)].map(
    (m) => Number(m[0]),
  ) as [number, number, number];
  return [tx + x * 50 * scale, ty + y * 50 * scale];
}
it.each([
  { width: 1000, height: 760 },
  { width: 624, height: 480 },
  { width: 1900, height: 700 },
])('fits the whole frame inside a $width x $height view', (size) => {
  const v = view({ size });
  const [left, top] = onScreen(v, frame.minX, frame.minY);
  const [right, bottom] = onScreen(v, 19, 23.5);
  expect(left).toBeGreaterThanOrEqual(60);
  expect(top).toBeGreaterThanOrEqual(55);
  expect(size.width - right).toBeCloseTo(left);
  expect(size.height - bottom).toBeCloseTo(top);
});
it('keeps the point under the pointer still while zooming', () => {
  const start = view({ pan: { x: 40, y: -25 } });
  const at = onScreen(start, 5.4, 19.2);
  const moved = zoomAt(start, 3.2, start.size, { x: at[0], y: at[1] });
  const after = onScreen({ ...start, ...moved }, 5.4, 19.2);
  expect(after[0]).toBeCloseTo(at[0]);
  expect(after[1]).toBeCloseTo(at[1]);
});
it('zooms far enough to fill the view with a 1.9 m bathroom, and stops at the limits', () => {
  const close = view({ zoom: ZOOM.max });
  expect(1.9 * 50 * viewScale(close)).toBeGreaterThan(close.size.width);
  expect(clampZoom(400)).toBe(ZOOM.max);
  expect(zoomAt(view(), 0.0001, view().size).zoom).toBe(ZOOM.min);
});
it('pans by the same distance as the pointer', () => {
  const [x, y] = onScreen(view(), 10, 14);
  const [px, py] = onScreen(view({ pan: { x: 37, y: -12 } }), 10, 14);
  expect(px - x).toBeCloseTo(37);
  expect(py - y).toBeCloseTo(-12);
});
