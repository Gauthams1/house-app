import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { pieceInHand } from '@house/editor-react';
/**
 * The piece takes the focus, so that the keyboard moves it. With empty hands the focus
 * goes to what was set down, or back to where the piece was picked up. Returns how to
 * name what was set down.
 */
export function useHandFocus(root: RefObject<HTMLElement | null>): (id: string) => void {
  const opener = useRef<Element | null>(null);
  const added = useRef('');
  useEffect((): (() => void) => {
    const surface = root.current?.closest('.plan-surface');
    opener.current ??= document.activeElement;
    root.current?.focus({ preventScroll: true });
    return (): void => {
      window.requestAnimationFrame((): void => {
        const idle = !document.activeElement || document.activeElement === document.body;
        if (pieceInHand() || !idle) return;
        const next = surface?.querySelector(`[data-id="${CSS.escape(added.current)}"]`);
        focusOn(next ?? opener.current);
      });
    };
  }, [root]);
  return useCallback((id: string): void => {
    added.current = id;
  }, []);
}
function focusOn(target: Element | null): void {
  if (target instanceof HTMLElement || target instanceof SVGElement)
    target.focus({ preventScroll: true });
}
