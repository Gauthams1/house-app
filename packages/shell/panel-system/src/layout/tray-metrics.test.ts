import { expect, it } from 'vitest';
import { clampWidth, isNarrow, widestTray } from './tray-metrics';
it('leaves the drawing 336 px beside the rails and the widest open tray', () => {
  for (const width of [668, 800, 848, 1024, 1179])
    expect(width - 64 - 48 - widestTray(width)).toBeGreaterThanOrEqual(336);
  expect([600, 800, 1024].map(widestTray)).toEqual([220, 352, 400]);
});
it('leaves the drawing 336 px between the two widest trays of a wide window', () => {
  expect([1179, 1180].map(isNarrow)).toEqual([true, false]);
  expect(1180 - 2 * widestTray(1180)).toBeGreaterThanOrEqual(336);
});
it('keeps a width on whole pixels between 220 and what the window has room for', () => {
  expect(clampWidth(301.4)).toBe(301);
  expect(clampWidth(500, 352)).toBe(352);
  expect(clampWidth(0, 352)).toBe(220);
});
