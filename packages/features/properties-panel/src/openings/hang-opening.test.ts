import { describe, expect, it } from 'vitest';
import { door, metres, piece } from '../house.test-support';
import { windowWalls } from './add-opening';
import { freeOffset, hungOn } from './hang-opening';
const living = piece('R1', 'room', { width: 6, depth: 4 });
const hall = piece('R2', 'room', { x: 6, width: 2, depth: 0.8, height: 2 });
const front = door({ id: 'D1', roomId: 'R1', wall: 'north', offset: 2 });
const all = [living, hall, front];

describe('the free place on a wall', () => {
  const taken = [{ offset: 2, width: 1 }];
  it('is where it was asked for, or right beside what is in the way', () => {
    expect(freeOffset(6, { offset: 4, width: 1 }, taken)).toBe(4);
    expect(freeOffset(6, { offset: 2.6, width: 1 }, taken)).toBe(3);
    expect(freeOffset(6, { offset: 1.8, width: 1 }, taken)).toBe(1);
    expect(freeOffset(6, { offset: 9, width: 1 }, taken)).toBe(5);
  });
  it('does not exist on a wall that is full', () => {
    expect(freeOffset(3.5, { offset: 0, width: 2.1 }, taken)).toBeUndefined();
  });
});

describe('hanging a door', () => {
  it('moves it to another wall and says where it leads now', () => {
    const corner = door({ id: 'D1', roomId: 'R1', wall: 'north', offset: 0 });
    const place = { roomId: 'R1', wall: 'east' } as const;
    expect(hungOn(corner, place, all, metres)).toMatchObject({
      opening: { wall: 'east', offset: 0, destinationId: 'R2' },
    });
    expect(hungOn(front, place, all, metres)).toMatchObject({
      opening: { wall: 'east', offset: 2, destinationId: undefined },
    });
  });
  it('lowers it under the walls of a lower room', () => {
    const next = hungOn(front, { roomId: 'R2', wall: 'north' }, all, metres);
    expect(next).toMatchObject({ opening: { roomId: 'R2', offset: 1.1 } });
    expect(typeof next === 'string' ? 0 : next.opening?.height).toBeCloseTo(1.99);
  });
  it('explains a wall that is too short', () => {
    expect(hungOn(front, { roomId: 'R2', wall: 'west' }, all, metres)).toBe(
      'That wall is 0.80 m long, shorter than this door. Make it narrower first.',
    );
  });
  it('gives a door without a wall the usual height and direction', () => {
    const loose = piece('D9', 'door', { x: 1, y: 3.8, width: 0.9 });
    expect(hungOn(loose, { roomId: 'R1' }, all, metres)).toMatchObject({
      opening: { roomId: 'R1', wall: 'south', height: 2.1, hinge: 'left', swing: 'in' },
    });
  });
});

it('prefers walls to the open air without openings for a window', () => {
  expect(windowWalls({ ...hall, depth: 4 }, all)).toEqual([
    'east',
    'north',
    'south',
    'west',
  ]);
  expect(windowWalls(living, all)[0]).toBe('south');
});
