import { expect, it } from 'vitest';
import type { Hand } from '@house/editor-react';
import { toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { toPlan } from './hand-view';
import { firstHold, showPiece, stepped } from './hold';
import type { Hold, Scene, Shown } from './hold';
import { openingSpots, spokenPlace } from './place-words';
import { inHand, villaFloor } from './placing.test-support';
const view: PlanView = {
  size: { width: 900, height: 700 },
  frame: { minX: 3, minY: 11, width: 16, depth: 12.5 },
  zoom: 1.4,
  pan: { x: 30, y: -12 },
};
const scene: Scene = {
  ...{ view, floor: villaFloor, finish: 'stone' },
  length: (n) => `${n.toFixed(2)} m`,
};
const at = (x: number, y: number, turned = 0): Hold => ({
  ...{ at: { x, y }, turned, mode: 'pointer' },
});
const room = (id: string): (typeof villaFloor.rooms)[number] | undefined =>
  villaFloor.rooms.find((r) => r.id === id);
const sofa: Hand = { tool: 'asset', item: 'FUR-001', width: 3.12, depth: 1.76 };
const door = inHand('door', 0.9, 0.1);
const step = (hand: Hand, hold: Hold, x: number, y: number): Hold =>
  stepped(hold, { x, y }, showPiece(hand, hold, scene), villaFloor);
it('reads the point under the pointer back from the screen', () => {
  const point = toPlan(view, toScreen(view, { x: 7.4, y: 15.8 }));
  expect(point.x).toBeCloseTo(7.4);
  expect(point.y).toBeCloseTo(15.8);
});
it('starts in the selected room, otherwise in the middle of the drawing', () => {
  expect(firstHold(sofa, scene, room('G2')).at).toEqual({ x: 5.2, y: 13.4 });
  const { x, y } = toScreen(view, firstHold(sofa, scene).at);
  expect([x, y].map(Math.round)).toEqual([450, 350]);
});
it('starts a door at a place of the room that is free', () => {
  for (const { id } of villaFloor.rooms)
    expect(showPiece(door, firstHold(door, scene, room(id)), scene).problem).toBe('');
});
it('keeps every piece where it stands when the arrow keys take over', () => {
  const pieces: [Hand, Hold][] = [
    [inHand('room', 5, 4), at(9.93, 17.07)],
    [door, at(7.2, 14)],
    [inHand('window', 1.2, 0.1), at(15, 10.8)],
    [inHand('wall', 3, 0.2), at(5, 12.6, 90)],
    [{ ...inHand('component', 3, 0.1), item: 'railing' }, at(24.2, 30.1)],
    [{ ...inHand('stair', 1.25, 4.3), to: 'L1' }, at(16.5, 18, 90)],
    [{ ...inHand('void', 1.5, 1.5), roomId: 'G2' }, at(5, 13)],
    [sofa, at(6.4, 13.4)],
    [sofa, at(5, 13.4, 90)],
  ];
  for (const [hand, hold] of pieces) {
    const { element } = showPiece(hand, hold, scene);
    expect(element).toBeDefined();
    expect(showPiece(hand, step(hand, hold, 0, 0), scene).element).toEqual(element);
  }
});
it('moves by exactly one step and does not turn furniture away from a wall', () => {
  // Against the east wall of Bedroom 2, with its back to it.
  const start = at(6.4, 13.4);
  const before = showPiece(sofa, start, scene).element;
  const once = step(sofa, start, -0.1, 0);
  const after = showPiece(sofa, step(sofa, once, -0.1, 0), scene).element;
  expect(before?.rotation).toBe(90);
  expect(after).toMatchObject({ rotation: 90, y: before?.y });
  expect(after?.x).toBeCloseTo((before?.x ?? 0) - 0.2);
});
it('says what is wrong with a size while it is being drawn', () => {
  const draw = (x: number, y: number): Shown =>
    showPiece(inHand('room', 5, 4), { ...at(x, y), from: { x: 21, y: 26 } }, scene);
  expect(draw(21.2, 26.1).problem).toBe('Drag a larger area to draw it.');
  expect(draw(21.6, 28).problem).toBe('A room needs at least 1.00 m each way.');
  expect(draw(24, 28)).toMatchObject({
    ...{ problem: '', piece: { kind: 'room', x: 21, y: 26, width: 3, depth: 2 } },
  });
});
it('says when no wall can hold a door', () => {
  const { element, problem } = showPiece(inHand('door', 30, 0.1), at(5, 13), scene);
  expect(element).toBeUndefined();
  expect(problem).toBe('No wall here is long enough for a door.');
});
it('names the wall of a door, in ever fewer words and never in too many', () => {
  const spots = (hold: Hold): string[] | undefined => {
    const { element } = showPiece(door, hold, scene);
    return element && openingSpots(element, villaFloor, scene.length);
  };
  expect(spots(at(7.2, 13.95))).toEqual([
    'Bedroom 2, east wall, 2.50 m from the corner.',
    'Bedroom 2, east wall, 2.50 m',
    'East wall, 2.50 m from the corner.',
    'East wall, 2.50 m',
  ]);
  // A long name costs the corner, not the room.
  expect(spots(at(10, 11.2))?.[0]).toMatch(
    /^Double-height family living, north wall, \d\.\d\d m$/,
  );
});
it('tells where a piece stands: in its room, or on the plot', () => {
  const place = (hand: Hand, hold: Hold): string | undefined => {
    const { element } = showPiece(hand, hold, scene);
    return element && spokenPlace(element, villaFloor, scene.length);
  };
  expect(place(sofa, at(5, 13.4))).toMatch(
    /^Bedroom 2, \d\.\d\d m from the west wall and \d\.\d\d m from the north wall\.$/,
  );
  expect(place(inHand('room', 5, 4), at(22, 28))).toBe(
    '19.50 m from the west and 26.00 m from the north of the plot.',
  );
});
