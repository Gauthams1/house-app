import { expect, it } from 'vitest';
import type { Hand } from '@house/editor-react';
import type { Point } from '@house/scene';
import { drawnPiece, isSlip } from './drawn-piece';
import { around, inHand } from './placing.test-support';
const part = (item: string, depth = 1): Hand => ({
  ...inHand('component', 4, depth),
  item,
});
const drawn = (hand: Hand, from: Point, to: Point): object | undefined =>
  drawnPiece(hand, { from, to }, around())?.piece;
it('draws a room from any corner to the opposite one', () => {
  const room = inHand('room', 5, 4);
  const expected = { kind: 'room', x: 20, y: 25, width: 3.5, depth: 2.2 };
  expect(drawn(room, { x: 20.02, y: 25 }, { x: 23.51, y: 27.17 })).toMatchObject(
    expected,
  );
  expect(drawn(room, { x: 23.51, y: 27.17 }, { x: 20.02, y: 25 })).toMatchObject(
    expected,
  );
});
it('puts both ends on the edges they are near', () => {
  const found = drawnPiece(
    inHand('room', 5, 4),
    { from: { x: 19.1, y: 11.05 }, to: { x: 23, y: 15.45 } },
    around(),
  );
  expect(found?.piece).toMatchObject({ x: 19, y: 11, width: 4, depth: 4.5 });
  expect(found?.guides.length).toBeGreaterThan(0);
});
it('draws walls and railings along the longer way and keeps their thickness', () => {
  expect(drawn(inHand('wall', 3, 0.2), { x: 20, y: 25 }, { x: 24, y: 25.4 })).toEqual({
    ...{ kind: 'part', type: 'wall', x: 20, y: 25, width: 4, depth: 0.2, rotation: 0 },
  });
  expect(drawn(part('railing', 0.1), { x: 20, y: 30 }, { x: 20.3, y: 26 })).toEqual({
    ...{ kind: 'part', type: 'railing', rotation: 90, width: 4, depth: 0.1 },
    ...{ x: 20.05, y: 26 },
  });
});
it('draws surfaces by both sides', () => {
  expect(drawn(part('slab'), { x: 20, y: 25 }, { x: 24, y: 28 })).toMatchObject({
    ...{ type: 'slab', width: 4, depth: 3 },
  });
});
it('stops a void at the edge of its room', () => {
  const cut = { ...inHand('void', 1.5, 1.5), roomId: 'G2' };
  expect(drawn(cut, { x: 4, y: 12 }, { x: 30, y: 13 })).toMatchObject({
    ...{ roomId: 'G2', x: 4, y: 12, width: expect.closeTo(3.3) as number, depth: 1 },
  });
});
it('takes a very short stroke for a slip', () => {
  expect(isSlip({ from: { x: 1, y: 1 }, to: { x: 1.2, y: 1.1 } })).toBe(true);
  expect(isSlip({ from: { x: 1, y: 1 }, to: { x: 4, y: 1.1 } })).toBe(false);
});
