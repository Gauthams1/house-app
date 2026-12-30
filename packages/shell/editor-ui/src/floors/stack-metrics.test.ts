import { expect, it } from 'vitest';
import { drawingWidth, stackSizes } from './stack-metrics';
/** A house of 16 by 11 m, as the drawing measures it without air between its floors. */
const pile = (floors: number, windowHeight = 900): ReturnType<typeof stackSizes> =>
  stackSizes({
    floors,
    model: { width: 24, height: 13.5 + 1.6 * floors + 0.6 },
    width: 164,
    windowHeight,
  });
it('leaves the names 124 px beside the drawing', () => {
  expect([220, 288, 400].map(drawingWidth)).toEqual([96, 164, 210]);
});
it('shows most of each floor when there is room', () => {
  const { scale, step } = pile(2);
  expect(step).toBeCloseTo(13.5 * 0.62);
  expect(scale).toBeCloseTo(164 / 24);
});
it('closes up when the pile would be too high for the window', () => {
  expect(pile(3).height).toBeLessThanOrEqual(251);
  expect(pile(3, 600).height).toBeLessThan(pile(3).height);
});
it('never puts two names closer than 36 px, however many floors there are', () => {
  for (const floors of [2, 4, 8]) {
    const { bottoms, strip } = pile(floors, 600);
    expect(strip).toBeGreaterThanOrEqual(35.9);
    const steps = bottoms.slice(2).map((bottom, i) => bottom - (bottoms[i + 1] ?? 0));
    for (const step of steps) expect(step).toBeCloseTo(strip);
  }
});
it('gives a single floor a button as high as its drawing', () => {
  const { strip, height, bottoms } = pile(1);
  expect(strip).toBeGreaterThan(40);
  expect((bottoms[0] ?? 0) + strip).toBeLessThanOrEqual(height + 0.1);
});
