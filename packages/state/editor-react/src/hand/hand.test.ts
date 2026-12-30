import { afterEach, expect, it } from 'vitest';
import { appSession, changeAppSession } from '../app-session';
import { changeHand, isDrawn, letGo, pickUp, pieceInHand, putAway } from './hand';
import type { Hand } from './hand';
import { handHints } from './hand-hint';
const room: Hand = { tool: 'room', width: 5, depth: 4 };
const item = (id: string): Hand => ({ tool: 'asset', item: id, width: 1, depth: 1 });
const part = (type: string): Hand => ({ ...room, tool: 'component', item: type });
afterEach(() => {
  putAway();
});
it('shows the plan when something is picked up in 3D', () => {
  changeAppSession({ page: 'design', view: '3d' });
  pickUp(room);
  expect(appSession().view).toBe('plan');
  expect(pieceInHand()).toEqual(room);
});
it('puts the piece away when the plan is left', () => {
  changeAppSession({ page: 'design', view: 'plan' });
  pickUp(room);
  changeAppSession({ selected: 'R1' });
  expect(pieceInHand()).toEqual(room);
  changeAppSession({ view: '3d' });
  expect(pieceInHand()).toBeNull();
  pickUp(room);
  changeAppSession({ page: 'home' });
  expect(pieceInHand()).toBeNull();
});
it('keeps the tool chosen after setting down, with the size it had', () => {
  changeAppSession({ page: 'design', view: 'plan' });
  pickUp(room);
  letGo();
  expect(pieceInHand()).toBeNull();
  changeHand({ width: 7 });
  expect(pieceInHand()).toBeNull();
  expect(putAway()).toBe(true);
});
it('changes the size of what is in hand, and nothing with empty hands', () => {
  changeHand({ width: 6 });
  expect(pieceInHand()).toBeNull();
  pickUp(room);
  changeHand({ width: 6 });
  expect(pieceInHand()).toEqual({ ...room, width: 6 });
});
it('draws the size of rooms, voids, lines and areas, but not of a column or a door', () => {
  const drawn = [room, { ...room, tool: 'void' as const }, part('slab'), part('wall')];
  expect(drawn.every(isDrawn)).toBe(true);
  expect(isDrawn({ ...room, tool: 'wall' })).toBe(true);
  expect(isDrawn(part('column'))).toBe(false);
  expect(isDrawn({ ...room, tool: 'door' })).toBe(false);
  expect(isDrawn(item('FUR-001'))).toBe(false);
});
it('says where the piece is, then what to do, each in ever shorter sentences', () => {
  const spot = 'Dining, west wall, 0.40 m from the corner.\nWest wall, 0.40 m';
  const door: Hand = { tool: 'door', width: 0.9, depth: 0.1 };
  expect(handHints(door, spot)).toEqual([
    'Dining, west wall, 0.40 m from the corner.',
    'West wall, 0.40 m',
    'Click to set it down. Escape cancels.',
    'Click to set it down.',
  ]);
  expect(handHints(room)[0]).toBe(
    'Click to set it down, or drag to draw it. Escape cancels.',
  );
});
it('names a library item unless its name is too long for the strip', () => {
  expect(handHints(item('FUR-001'))[0]).toBe(
    'Click to set down Main modular sofa. Escape cancels.',
  );
  expect(handHints(item('BIKE-int650'))[0]).toBe('Click to set it down. Escape cancels.');
});
