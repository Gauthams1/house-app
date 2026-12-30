import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import type { PlanCamera } from './usePlanCamera';
const WHEEL_FACTOR = 0.0015;
/** One wheel event may not jump more than this many notches. */
const MAX_DELTA = 240;
function bindWheel(el: HTMLElement, zoomBy: PlanCamera['zoomBy']): () => void {
  const wheel = (event: WheelEvent): void => {
    event.preventDefault();
    const box = el.getBoundingClientRect();
    const delta = Math.max(-MAX_DELTA, Math.min(MAX_DELTA, event.deltaY));
    zoomBy(Math.exp(-delta * WHEEL_FACTOR), {
      x: event.clientX - box.left,
      y: event.clientY - box.top,
    });
  };
  el.addEventListener('wheel', wheel, { passive: false });
  return (): void => {
    el.removeEventListener('wheel', wheel);
  };
}
export function usePlanPanWheel(
  surface: RefObject<HTMLDivElement | null>,
  { zoomBy, panBy }: Pick<PlanCamera, 'zoomBy' | 'panBy'>,
): {
  down: (event: ReactPointerEvent<HTMLElement>) => void;
  move: (event: ReactPointerEvent<HTMLElement>) => void;
  up: (event: ReactPointerEvent<HTMLElement>) => void;
} {
  const gesture = useRef<{ id: number; x: number; y: number } | undefined>(undefined);
  useEffect(
    (): (() => void) | undefined =>
      surface.current ? bindWheel(surface.current, zoomBy) : undefined,
    [surface, zoomBy],
  );
  return {
    down: (event): void => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    move: (event): void => {
      const g = gesture.current;
      if (event.pointerId !== g?.id) return;
      if (!(event.buttons & 1)) {
        gesture.current = undefined;
        return;
      }
      event.preventDefault();
      panBy(event.clientX - g.x, event.clientY - g.y);
      g.x = event.clientX;
      g.y = event.clientY;
    },
    up: (event): void => {
      if (event.pointerId !== gesture.current?.id) return;
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        event.currentTarget.releasePointerCapture(event.pointerId);
      gesture.current = undefined;
    },
  };
}
