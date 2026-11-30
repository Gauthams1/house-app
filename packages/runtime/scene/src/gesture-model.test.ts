import { expect, it } from 'vitest';
import type { DragGesture } from './gesture-model';
import { moveGesture, validGesture } from './gesture-model';
const element = {
  id: 'F1',
  name: 'Sofa',
  kind: 'furniture' as const,
  x: 1,
  y: 2,
  width: 2,
  depth: 1,
  rotation: 45,
  material: 'stone',
};
const gesture: DragGesture = {
  pointer: 1,
  revision: 0,
  origin: { x: 10, y: 20 },
  element,
  before: [element],
  latest: element,
};
it('preserves the grab offset and snaps world deltas to 0.1 m', (): void => {
  expect(moveGesture(gesture, { x: 10.24, y: 20.17 }, false)).toMatchObject({
    x: 1.2,
    y: 2.2,
    rotation: 45,
  });
});
it('Alt bypasses snapping', (): void => {
  expect(moveGesture(gesture, { x: 10.25, y: 20.5 }, true)).toMatchObject({
    x: 1.25,
    y: 2.5,
  });
});
it('rejects out-of-bounds gestures without changing the starting model', (): void => {
  expect(validGesture({ ...gesture, latest: { ...element, x: 101 } })).toBe(false);
  expect(gesture.before[0]?.x).toBe(1);
});
