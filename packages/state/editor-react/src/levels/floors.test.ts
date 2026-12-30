import { expect, it } from 'vitest';
import type { Floor } from './floors';
import { floorBeside, sortedFloors } from './floors';
const floor = (id: string, elevation: number): Floor => ({
  id,
  name: id,
  kind: 'upper',
  elevation,
  height: 3,
});
const house = { levels: [floor('L1', 3.2), floor('G', 0), floor('B1', -3)] };
it('goes from the lowest floor to the highest, however they are stored', () => {
  expect(sortedFloors(house).map(({ id }) => id)).toEqual(['B1', 'G', 'L1']);
  expect(house.levels[0]?.id).toBe('L1');
});
it('finds the next floor up or down, and none beyond the last', () => {
  expect(floorBeside(house, 'G', 1)?.id).toBe('L1');
  expect(floorBeside(house, 'G', -1)?.id).toBe('B1');
  expect(floorBeside(house, 'L1', 1)).toBeUndefined();
  expect(floorBeside(house, 'missing', 1)).toBeUndefined();
  expect(floorBeside(undefined, 'G', 1)).toBeUndefined();
});
