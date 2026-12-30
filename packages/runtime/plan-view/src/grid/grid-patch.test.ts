import { expect, it } from 'vitest';
import type { PlanView } from '../plan-camera';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import { gridPatch, gridPath } from './grid-patch';
const viewAt = (zoom: number, x = 0, y = 0): PlanView => ({
  size: { width: 864, height: 816 },
  frame: { minX: 3, minY: 11, width: 16, depth: 12.5 },
  ...{ zoom, pan: { x, y } },
});
it('covers the view at every zoom, and its lines are never close together', () => {
  for (const zoom of [0.25, 0.4, 1, 3, 16]) {
    const view = viewAt(zoom, 340, -90);
    const patch = gridPatch(view);
    const from = toScreen(view, patch);
    const to = toScreen(view, { x: patch.right, y: patch.bottom });
    expect(Math.max(from.x, from.y)).toBeLessThanOrEqual(0);
    expect(to.x).toBeGreaterThanOrEqual(864);
    expect(to.y).toBeGreaterThanOrEqual(816);
    expect(patch.step * pixelsPerMetre(view)).toBeGreaterThanOrEqual(18);
  }
});
it('has a line at every metre, and at every five metres further out', () => {
  expect(gridPatch(viewAt(1)).step).toBe(1);
  expect(gridPatch(viewAt(0.25)).step).toBe(5);
});
it('stays the same while the view moves a little', () => {
  expect(gridPatch(viewAt(1, 30, 12))).toEqual(gridPatch(viewAt(1)));
});
it('draws whole metres in drawing units', () => {
  const path = gridPath({ step: 1, x: 0, y: 0, right: 2, bottom: 1 });
  expect(path).toBe('M0 0V50M50 0V50M100 0V50M0 0H100M0 50H100');
});
