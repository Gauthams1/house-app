import { useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
const MIN = 0.6;
const MAX = 1.2;
const WHEEL_FACTOR = 0.0015;
function clamp(value: number): number {
  return Math.min(MAX, Math.max(MIN, value));
}
function bindWheel(
  surface: RefObject<HTMLDivElement | null>,
  zoom: number,
  setZoom: (zoom: number) => void,
): (() => void) | undefined {
  const el = surface.current;
  if (!el) return undefined;
  const wheel = (event: WheelEvent): void => {
    event.preventDefault();
    setZoom(clamp(zoom * Math.exp(-event.deltaY * WHEEL_FACTOR)));
  };
  el.addEventListener('wheel', wheel, { passive: false });
  return (): void => {
    el.removeEventListener('wheel', wheel);
  };
}
export function usePlanPanWheel(
  surface: RefObject<HTMLDivElement | null>,
  zoom: number,
  setZoom: (zoom: number) => void,
  panBy: (dx: number, dy: number) => void,
): {
  down: (event: ReactPointerEvent<HTMLElement>) => void;
  move: (event: ReactPointerEvent<HTMLElement>) => void;
  up: (event: ReactPointerEvent<HTMLElement>) => void;
} {
  const gesture = useRef<{ id: number; x: number; y: number } | undefined>(undefined);
  useEffect(
    (): (() => void) | undefined => bindWheel(surface, zoom, setZoom),
    [surface, zoom, setZoom],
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
