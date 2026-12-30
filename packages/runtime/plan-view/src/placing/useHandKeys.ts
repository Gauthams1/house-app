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
/**
 * Escape takes back a size that is being drawn, or a piece that is still being pulled out
 * of its panel. In all other cases the workspace knows whether the piece goes away first.
 * A press outside the drawing and the panels it comes from empties the hand.
 */
export function usePutAway(
  root: RefObject<HTMLElement | null>,
  cancelDrawing: () => boolean,
): void {
  useEffect((): (() => void) => {
    const drawing = root.current?.closest('main') ?? root.current?.parentElement;
    const escape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      const pulled = !!pieceInHand()?.dragged;
      if (pulled) putAway();
      if (cancelDrawing() || pulled) event.preventDefault();
    };
    const press = ({ target }: Event): void => {
      if (!(target instanceof Element) || drawing?.contains(target)) return;
      if (!target.closest('[data-keeps-hand]')) letGo();
    };
    window.addEventListener('keydown', escape, true);
    window.addEventListener('pointerdown', press, true);
    return (): void => {
      window.removeEventListener('keydown', escape, true);
      window.removeEventListener('pointerdown', press, true);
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
