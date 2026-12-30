import type { PointerEvent } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { changeAppSession } from '../app-session';
import { chooseTool, letGo, pickUp, pieceInHand, putAway } from './hand';
import type { Hand } from './hand';
import { handSource } from './hand-source';
import type { HandSource } from './hand-source';
const room: Hand = { tool: 'room', width: 5, depth: 4 };
let page: EventTarget;
const target = {
  setPointerCapture: vi.fn<(id: number) => void>(),
  releasePointerCapture: vi.fn<(id: number) => void>(),
};
const pointer = (
  x: number,
  more: Partial<PointerEvent> = {},
): PointerEvent<HTMLElement> =>
  ({
    ...{ button: 0, buttons: 1, clientX: x, clientY: 0, pointerId: 1 },
    ...{ pointerType: 'mouse', currentTarget: target, ...more },
  }) as unknown as PointerEvent<HTMLElement>;
const source = (): HandSource => handSource(() => room, pieceInHand() !== null);
beforeEach(() => {
  vi.useFakeTimers();
  page = new EventTarget();
  vi.stubGlobal('window', page);
  changeAppSession({ page: 'design', view: 'plan' });
});
afterEach(() => {
  putAway();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('takes a piece in hand with one click and puts it away with the next', () => {
  source().onClick();
  expect(pieceInHand()).toEqual(room);
  source().onClick();
  expect(pieceInHand()).toBeNull();
});
it('picks the piece up again when only the tool is still chosen', () => {
  pickUp(room);
  letGo();
  source().onClick();
  expect(pieceInHand()).toEqual(room);
});
it('pulls the piece out of the panel once it moves', () => {
  source().onPointerDown(pointer(0));
  source().onPointerMove(pointer(3));
  expect(pieceInHand()).toBeNull();
  source().onPointerMove(pointer(9));
  expect(pieceInHand()).toEqual({ ...room, dragged: true });
  expect(target.releasePointerCapture).toHaveBeenCalledOnce();
});
it('does not pick up again with the click that ends a pull', () => {
  source().onPointerDown(pointer(0));
  source().onPointerMove(pointer(9));
  letGo();
  page.dispatchEvent(new Event('pointerup'));
  source().onClick();
  expect(pieceInHand()).toBeNull();
  vi.runAllTimers();
  source().onClick();
  expect(pieceInHand()).toEqual(room);
});
it('leaves dragging with a finger to the panel, which scrolls', () => {
  source().onPointerDown(pointer(0, { pointerType: 'touch' }));
  source().onPointerMove(pointer(40));
  expect(pieceInHand()).toBeNull();
});
it('does not pull after a press that never ended here', () => {
  source().onPointerDown(pointer(0));
  source().onPointerMove(pointer(40, { buttons: 0 }));
  source().onPointerMove(pointer(80));
  expect(pieceInHand()).toBeNull();
});
it('closes a tool that has nothing to set down', () => {
  chooseTool({ ...room, tool: 'wall' });
  expect(pieceInHand()).toBeNull();
  expect(putAway()).toBe(true);
  expect(putAway()).toBe(false);
});
