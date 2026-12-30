import type { PointerEvent } from 'react';
import { pickUp, putAway } from './hand';
import type { Hand } from './hand';
/** A press that moves further than this pulls the piece out of its panel, in pixels. */
const PULL = 4;
let press: { x: number; y: number } | null = null;
/** The click that ends a pull must not pick the piece up once more. */
let pulled = false;
type Handler = (event: PointerEvent<HTMLElement>) => void;
export interface HandSource {
  onClick: () => void;
  onPointerDown: Handler;
  onPointerMove: Handler;
}
/**
 * What a control in a panel does when it stands for a piece. A click takes the piece in
 * hand, or puts it away when it is there already. Dragging pulls it onto the drawing.
 */
export function handSource(piece: () => Hand, held: boolean): HandSource {
  return {
    onPointerDown: (e): void => {
      // A finger scrolls the panel. It picks up by tapping.
      if (e.button !== 0 || e.pointerType === 'touch') return;
      press = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e): void => {
      if (e.buttons !== 1) press = null;
      if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) <= PULL) return;
      press = null;
      ignoreItsClick();
      e.currentTarget.releasePointerCapture(e.pointerId);
      pickUp({ ...piece(), dragged: true });
    },
    onClick: (): void => {
      press = null;
      if (pulled) return;
      if (held) putAway();
      else pickUp(piece());
    },
  };
}
function ignoreItsClick(): void {
  pulled = true;
  const over = new AbortController();
  const done = (): void => {
    over.abort();
    setTimeout((): void => {
      pulled = false;
    });
  };
  for (const type of ['pointerup', 'pointercancel'])
    window.addEventListener(type, done, { signal: over.signal, capture: true });
}
