import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { Hand } from '@house/editor-react';
import { snapFloor } from './snap-lines';
import { around, held, inHand, room, villaFloor } from './placing.test-support';
const roomInHand = inHand('room', 5, 4);
const item = (id: string): Hand => ({ tool: 'asset', item: id, width: 1, depth: 1 });
const emptyPlot = snapFloor({
  elements: [],
  building: defaultBuilding(),
  activeLevel: 'G',
});
it('centres a room on the pointer and moves it in steps of 0.10 m', () => {
  const found = held(roomInHand, { x: 12.04, y: 10.03 }, around('pointer', emptyPlot));
  expect(found?.piece).toMatchObject({ x: 9.5, y: 8, width: 5, depth: 4 });
  expect(found?.guides).toEqual([]);
});
it('lines a room up with the edges of other rooms and shows the lines', () => {
  const next = snapFloor({ elements: [room('R1')], activeLevel: 'G' });
  const found = held(roomInHand, { x: 7.62, y: 2.13 }, around('pointer', next));
  expect(found?.piece).toMatchObject({ x: 5, y: 0 });
  expect(found?.guides).toEqual([
    { from: { x: 5, y: 0 }, to: { x: 5, y: 4 } },
    { from: { x: 0, y: 0 }, to: { x: 10, y: 0 } },
    { from: { x: 0, y: 4 }, to: { x: 10, y: 4 } },
  ]);
});
it('keeps a room inside the setbacks while its middle is there', () => {
  const at = (x: number, y: number): object | undefined =>
    held(roomInHand, { x, y }, around('pointer', emptyPlot))?.piece;
  expect(at(3, 3)).toMatchObject({ x: 2, y: 2 });
  expect(at(1, 3)).toMatchObject({ x: -1.5 });
});
it('keeps the step of an arrow key and is pulled only at the last centimetres', () => {
  const at = (x: number): object | undefined =>
    held(roomInHand, { x, y: 27 }, around('keys'))?.piece;
  expect(at(10.03)).toMatchObject({ x: 7.53 });
  expect(at(9.93)).toMatchObject({ x: 7.4 });
});
it('goes exactly where it is held without snapping', () => {
  const found = held(roomInHand, { x: 5.034, y: 13.016 }, around('free'));
  expect(found?.piece).toMatchObject({ x: 2.53, y: 11.02 });
  expect(found?.guides).toEqual([]);
});
it('slides a door along the nearest wall and keeps it clear of the corners', () => {
  const door = (x: number, y: number): object | undefined =>
    held(inHand('door', 0.9, 0.1), { x, y })?.piece;
  expect(door(4.94, 15.6)).toMatchObject({ roomId: 'G2', wall: 'south', offset: 1.5 });
  expect(door(3.1, 15.7)).toMatchObject({ roomId: 'G2', wall: 'west', offset: 3.75 });
  // The same wall, seen from the bathroom below it.
  expect(door(4, 15.9)).toMatchObject({ roomId: 'GB', wall: 'north' });
});
it('stops in the middle of a wall and marks it', () => {
  const found = held(inHand('window', 1.2, 0.1), { x: 3.1, y: 13.45 });
  expect(found?.piece).toMatchObject({ wall: 'west', offset: 1.8 });
  expect(found?.guides).toHaveLength(1);
});
it('finds no place for an opening wider than every wall', () => {
  expect(held(inHand('door', 7, 0.1), { x: 5, y: 13 })).toBeUndefined();
});
it('puts furniture with its back flat against a wall that is close', () => {
  const bed = (x: number, y: number, turned = 0): object | undefined =>
    held(item('BUILTIN-BED'), { x, y }, { turned })?.piece;
  // 1.80 m wide and 2.10 m deep; the face of the wall is 0.08 m inside the room's edge.
  expect(bed(5, 12.2)).toEqual({
    ...{ kind: 'object', assetId: 'BUILTIN-BED', rotation: 0 },
    ...{ x: 5, y: expect.closeTo(12.13) as number },
  });
  expect(bed(6.2, 13.5)).toMatchObject({
    rotation: 90,
    x: expect.closeTo(6.27) as number,
  });
  expect(bed(5, 14.6)).toMatchObject({ rotation: 180 });
  expect(bed(4, 13.5)).toMatchObject({ rotation: 270 });
  expect(bed(5, 11.9, 90)).toMatchObject({
    rotation: 90,
    y: expect.closeTo(11.98) as number,
  });
});
it('puts furniture into a corner, and lets it stand free away from the walls', () => {
  const found = held(item('BUILTIN-CABINET'), { x: 3.95, y: 11.3 });
  expect(found?.piece).toMatchObject({
    x: expect.closeTo(3.88) as number,
    y: expect.closeTo(11.355) as number,
  });
  expect(found?.guides).toHaveLength(2);
  expect(
    held(item('BUILTIN-CABINET'), { x: 5.04, y: 13.38 }, { turned: 90 })?.piece,
  ).toEqual({
    ...{ kind: 'object', assetId: 'BUILTIN-CABINET', x: 5, y: 13.4, rotation: 90 },
  });
});
it('turns furniture with a room that stands at an angle', () => {
  const angled = snapFloor({
    elements: [room('R1', { rotation: 30 })],
    activeLevel: 'G',
  });
  const at = { x: 2.5 * Math.cos(Math.PI / 6) - 0.6 * 0.5, y: 2.5 * 0.5 + 0.6 * 0.87 };
  const found = held(item('BUILTIN-CABINET'), at, around('pointer', angled));
  expect(found?.piece).toMatchObject({ rotation: 30 });
});
it('keeps trees and cars off the walls but on the plot', () => {
  expect(held(item('VEG-005'), { x: 5, y: 12 })?.piece).toMatchObject({
    rotation: 0,
    y: 12,
  });
  expect(held(item('VEG-005'), { x: 0.4, y: 30 })?.piece).toMatchObject({
    x: 1.75,
    y: 30,
  });
});
it('stands a stair between the walls of the room it is held over', () => {
  const stair = { ...inHand('stair', 1.25, 4.3), to: 'L1' };
  expect(held(stair, { x: 14, y: 20 })?.piece).toMatchObject({
    ...{ kind: 'stair', x: expect.closeTo(13.68) as number, to: 'L1' },
  });
  expect(held(stair, { x: 16.5, y: 18 }, { turned: 90 })?.piece).toMatchObject({
    ...{ rotation: 90, y: expect.closeTo(17.58) as number, x: 18.7 },
  });
});
it('joins the middle of a wall and a column to the edges of rooms', () => {
  const wall = held({ ...inHand('wall', 3, 0.2) }, { x: 8.95, y: 13.1 });
  expect(wall?.piece).toMatchObject({ type: 'wall', x: 7.4, width: 3 });
  const upright = held(inHand('wall', 3, 0.2), { x: 5, y: 12.6 }, { turned: 90 });
  expect(upright?.piece).toMatchObject({ x: 5, y: 11, rotation: 90 });
  const column = { ...inHand('component', 0.3, 0.3), item: 'column' };
  expect(held(column, { x: 7.35, y: 16.53 })?.piece).toMatchObject({
    ...{ x: expect.closeTo(7.25) as number, y: expect.closeTo(16.35) as number },
  });
});
it('keeps a void inside its room', () => {
  const cut = { ...inHand('void', 1.5, 1.5), roomId: 'G2' };
  expect(held(cut, { x: 20, y: 0 })?.piece).toMatchObject({
    ...{ x: expect.closeTo(5.8) as number, y: expect.closeTo(11.1) as number },
  });
  expect(held({ ...cut, roomId: 'gone' }, { x: 5, y: 13 })).toBeUndefined();
});
it('knows the rooms of the floor it was made for', () => {
  expect(villaFloor.rooms).toHaveLength(12);
  expect(villaFloor.plot).toMatchObject({ right: 28 });
});
