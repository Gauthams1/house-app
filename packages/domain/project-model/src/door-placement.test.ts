import { expect, it } from 'vitest';
import type { ModelElement } from './element-schema';
import { newDoor } from './door-placement';
const room: ModelElement = {
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 4,
  rotation: 0,
  material: 'stone',
};
it('infers a neighboring destination across the chosen wall', (): void => {
  const neighbor: ModelElement = { ...room, id: 'R2', y: -4 };
  expect(newDoor(room, 'D1', [room, neighbor])?.opening?.destinationId).toBe('R2');
});
it('finds another non-overlapping span for an additional doorway', (): void => {
  const first = newDoor(room, 'D1', [room]);
  if (!first) throw new Error('Missing first doorway');
  expect(newDoor(room, 'D2', [room, first])?.opening?.offset).toBeCloseTo(1.1);
});
it('ignores a coincident neighbor on another level', (): void => {
  const host = { ...room, levelId: 'L1' };
  const downstairs = { ...room, id: 'R2', y: -4, levelId: 'G' };
  const upstairs = { ...downstairs, id: 'R3', levelId: 'L1' };
  expect(newDoor(host, 'D1', [host, downstairs, upstairs])?.opening?.destinationId).toBe(
    'R3',
  );
});
