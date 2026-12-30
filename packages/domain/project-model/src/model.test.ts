import { expect, it } from 'vitest';
import { roomSchema, starterRoom } from './index';

it('rejects invalid boundary data', (): void => {
  expect(roomSchema.safeParse({ ...starterRoom, width: -1 }).success).toBe(false);
  expect(roomSchema.safeParse({ ...starterRoom, width: Infinity }).success).toBe(false);
});
