import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { PlanView } from '../plan-camera';
vi.mock('@house/editor-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePreferences: (): object => defaultPreferences,
}));
const { floorLabels, labelsClearOf } = await import('./floor-labels');
const { labelBox } = await import('./room-label');
const { PlanDimensions } = await import('./PlanDimensions');
const { planBounds } = await import('../plan-bounds');
const { toScreen } = await import('../plan-camera');
const elements = referenceVilla('Villa').elements.filter(
  (e) => (e.levelId ?? 'G') === 'G',
);
const preferences = defaultPreferences;
const frame = planBounds(elements);
/** The drawing in windows of 1920, 1440, 1024 and 800 pixels, and two zooms. */
const views = [
  [1344, 1116, 1],
  [864, 816, 1],
  [624, 616, 1],
  [400, 516, 1],
  [864, 816, 0.6],
  [864, 816, 3],
].map(([width = 0, height = 0, zoom = 1]): PlanView => ({
  size: { width, height },
  frame,
  zoom,
  pan: { x: 0, y: 0 },
}));
/** Boxes may share an edge. */
const isApart = (a: Box, b: Box): boolean =>
  Math.max(b.x - a.right, a.x - b.right, b.y - a.bottom, a.y - b.bottom) > -0.01;
const clashes = (boxes: Box[], others = boxes): number =>
  boxes.filter((a) => others.some((b) => a !== b && !isApart(a, b))).length;

it('never writes one name over another, in the house or in the key', () => {
  for (const view of views) {
    const { rooms, key } = floorLabels({ elements, view, preferences });
    expect(rooms.length).toBeGreaterThan(5);
    expect(clashes([...rooms.map(labelBox), ...key])).toBe(0);
  }
});
it('explains every mark in the key, and leaves the marks out where it cannot', () => {
  const plot = { minX: 0, minY: 0, width: 28, depth: 36 };
  const far = views.slice(0, 3).map((view) => ({ ...view, frame: plot }));
  for (const view of [...views, ...far]) {
    const { rooms, key } = floorLabels({ elements, view, preferences });
    const marks = rooms.filter((r) => r.mark).map((r) => r.id);
    expect(new Set(key.map((k) => k.id))).toEqual(new Set(marks));
  }
});
it('sets the key below the house, no wider than the house', () => {
  for (const view of views) {
    const end = toScreen(view, { x: frame.minX + frame.width, y: frame.minY });
    const foot = toScreen(view, { x: frame.minX, y: frame.minY + frame.depth });
    const { key } = floorLabels({ elements, view, preferences });
    const wrong = key.filter((k) => k.y < foot.y || k.x < foot.x || k.right > end.x + 8);
    expect(wrong).toEqual([]);
  }
});
it('moves a name that would lie under a figure, and leaves the others alone', () => {
  for (const view of views) {
    const plan = { elements, view, preferences };
    const all = floorLabels(plan);
    // The key does not grow and shrink while an element moves.
    for (const chip of all.rooms.map(chipOn)) {
      const { rooms, key } = labelsClearOf(plan, [chip]);
      expect(key).toBe(all.key);
      expect(clashes(rooms.map(labelBox)) + clashes(rooms.map(labelBox), [chip])).toBe(0);
      expect(rooms.filter((r) => !all.rooms.includes(r)).length).toBeLessThan(3);
    }
  }
});
/** A figure over the first letters of a name. */
function chipOn(label: Parameters<typeof labelBox>[0]): Box {
  const { x, y } = labelBox(label);
  return { x: x - 20, y: y - 10, right: x + 32, bottom: y + 18 };
}
it('leaves out a dimension that a figure would cover in part', () => {
  const [, view] = views;
  if (!view) throw new Error('No view');
  const { x, y } = toScreen(view, { x: 5.2, y: frame.minY });
  const chip = { x: x - 26, y: y - 40, right: x + 26, bottom: y - 12 };
  const text = (avoid: Box[]): string =>
    renderToStaticMarkup(createElement(PlanDimensions, { elements, view, avoid }));
  expect(text([])).toContain('>4.40<');
  expect(text([chip])).not.toContain('>4.40<');
  expect(text([chip])).toContain('>6.20<');
});
