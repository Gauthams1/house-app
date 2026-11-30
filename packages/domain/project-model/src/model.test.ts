import { expect, it } from 'vitest';
import { roomArea, roomSchema, starterRoom } from './index';

it('rejects invalid boundary data and calculates metric area', (): void => {
  expect(roomSchema.safeParse({ ...starterRoom, width: -1 }).success).toBe(false);
  expect(roomSchema.safeParse({ ...starterRoom, width: Infinity }).success).toBe(false);
  expect(roomArea(starterRoom)).toBe(20);
});
