import { useEffect } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import { letGo, pieceInHand, putAway } from '@house/editor-react';
import type { Point } from '@house/scene';
const arrows: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
export interface HandActions {
  step: (by: Point) => void;
  turn: () => void;
  setDown: () => void;
}
/** Arrow keys move the piece by 0.10 m, with Shift by 1 m. */
export function handKeys({
  step,
  turn,
  setDown,
}: HandActions): (event: ReactKeyboardEvent) => void {
  return (event): void => {
    if (event.metaKey || event.ctrlKey) return;
    const arrow = arrows[event.key];
    const by = event.shiftKey ? 1 : 0.1;
    if (arrow) step({ x: arrow.x * by, y: arrow.y * by });
    else if (event.key.toLowerCase() === 'r') turn();
    else if (event.key === 'Enter' || event.key === ' ') setDown();
    else return;
    event.preventDefault();
    event.stopPropagation();
  };
}
/** The panels that a piece comes from, and controls about it. */
const KEEPS_HAND = '[data-keeps-hand]';
const isIn = (target: EventTarget | null, selector: string): boolean =>
  target instanceof Element && target.closest(selector) !== null;
/**
 * Where Escape is not for the workspace, which puts the piece away in all other cases. With
 * the button down it takes back the size that is being drawn, or the piece that is being
 * pulled out of its panel. In a field with nothing to take back it is for the piece too.
 */
function escapeKeys(
  cancelDrawing: () => boolean,
): Record<'first' | 'last', (event: KeyboardEvent) => void> {
  return {
    first: (event): void => {
      if (event.key !== 'Escape') return;
      const pulled = !!pieceInHand()?.dragged;
      if (pulled) putAway();
      if (cancelDrawing() || pulled) event.preventDefault();
    },
    last: (event): void => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (isIn(event.target, KEEPS_HAND) && putAway()) event.preventDefault();
    },
  };
}
/** Escape puts the piece away. So does a press outside the drawing and its panels. */
export function usePutAway(
  root: RefObject<HTMLElement | null>,
  cancelDrawing: () => boolean,
): void {
  useEffect((): (() => void) => {
    const drawing = root.current?.closest('main') ?? root.current?.parentElement;
    const press = ({ target }: Event): void => {
      const isInside = target instanceof Node && drawing?.contains(target);
      if (!isInside && !isIn(target, KEEPS_HAND)) letGo();
    };
    const escape = escapeKeys(cancelDrawing);
    const over = new AbortController();
    const { signal } = over;
    window.addEventListener('keydown', escape.first, { capture: true, signal });
    window.addEventListener('keydown', escape.last, { signal });
    window.addEventListener('pointerdown', press, { capture: true, signal });
    return (): void => {
      over.abort();
    };
  }, [root, cancelDrawing]);
}
/** A piece that was pulled out of its panel is gone when it is let go elsewhere. */
export function useLetGo(dragged: boolean): void {
  useEffect((): (() => void) | undefined => {
    if (!dragged) return undefined;
    window.addEventListener('pointerup', letGo);
    window.addEventListener('pointercancel', letGo);
    return (): void => {
      window.removeEventListener('pointerup', letGo);
      window.removeEventListener('pointercancel', letGo);
    };
  }, [dragged]);
}
