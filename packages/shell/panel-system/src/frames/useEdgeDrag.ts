import { useRef } from 'react';
import type { PointerEvent } from 'react';
import type { PanelSide } from '../contracts/panels';
import { clampWidth } from '../layout/tray-metrics';
interface Edge {
  side: PanelSide;
  width: number;
  widest: number;
  resize: (width: number) => void;
}
type Press = PointerEvent<HTMLInputElement>;
interface EdgeDrag {
  onPointerDown: (event: Press) => void;
  onPointerMove: (event: Press) => void;
  onLostPointerCapture: () => void;
}
/** While the edge moves, only the tray in the page follows it. The width is kept at the end. */
export function useEdgeDrag({ side, width, widest, resize }: Edge): EdgeDrag {
  const drag = useRef<{ x: number; from: number; to: number } | null>(null);
  return {
    onPointerDown: (event): void => {
      if (event.button) return;
      // The browser would move the thumb of the range to the pointer.
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.focus({ preventScroll: true });
      drag.current = { x: event.clientX, from: width, to: width };
    },
    onPointerMove: (event): void => {
      const held = drag.current;
      if (!held) return;
      const moved = (event.clientX - held.x) * (side === 'left' ? 1 : -1);
      held.to = clampWidth(held.from + moved, widest);
      const tray = event.currentTarget.closest<HTMLElement>('.tray');
      tray?.style.setProperty('--tray-width', `${String(held.to)}px`);
    },
    onLostPointerCapture: (): void => {
      const held = drag.current;
      drag.current = null;
      if (held && held.to !== held.from) resize(held.to);
    },
  };
}
