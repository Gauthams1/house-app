import { useCallback, useRef } from 'react';
import type { PointerEvent } from 'react';
import { changeHand, isDrawn } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { Point } from '@house/scene';
import type { PlanView } from '../plan-camera';
import { toPlan } from './hand-view';
import type { Hold } from './hold';
/** Moving less than this with the button down is still a click, in pixels. */
const DRAG = 4;
interface Press extends Point {
  /** Where the button went down on the plan. */
  from: Point;
  drawing: boolean;
}
interface Options {
  hand: Hand;
  view: PlanView;
  turned: number;
  /** Shows the piece in another place. */
  move: (hold: Hold) => void;
  setDown: (hold: Hold) => void;
}
type Handler = (event: PointerEvent<HTMLElement>) => void;
export interface HandPointer {
  events: Record<
    'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel',
    Handler
  >;
  /** Forgets the size that is being drawn; false when nothing was. */
  cancelDrawing: () => boolean;
}
/** A click sets the piece down. Dragging draws its size, for what is drawn by size. */
export function useHandPointer(options: Options): HandPointer {
  const press = useRef<Press | null>(null);
  const cancelDrawing = useCallback((): boolean => {
    const drawing = !!press.current?.drawing;
    press.current = null;
    return drawing;
  }, []);
  const { hand, move, setDown } = options;
  return {
    cancelDrawing,
    events: {
      onPointerDown: (e): void => {
        // The drawing below must not start to pan, and the piece keeps the focus.
        e.stopPropagation();
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        press.current = startOf(e, options);
      },
      onPointerMove: (e): void => {
        e.stopPropagation();
        move(holdAt(e, options, press.current));
      },
      onPointerUp: (e): void => {
        e.stopPropagation();
        if (e.button !== 0 || (!press.current && !hand.dragged)) return;
        const hold = holdAt(e, options, press.current);
        press.current = null;
        if (hand.dragged) changeHand({ dragged: false });
        setDown(hold);
      },
      onPointerCancel: cancelDrawing,
    },
  };
}
function pointAt(e: PointerEvent<HTMLElement>, view: PlanView): Point {
  const { left, top } = e.currentTarget.getBoundingClientRect();
  return toPlan(view, { x: e.clientX - left, y: e.clientY - top });
}
const startOf = (e: PointerEvent<HTMLElement>, { view }: Options): Press => ({
  ...{ x: e.clientX, y: e.clientY },
  from: pointAt(e, view),
  drawing: false,
});
function holdAt(
  e: PointerEvent<HTMLElement>,
  { hand, view, turned }: Options,
  press: Press | null,
): Hold {
  if (
    press &&
    isDrawn(hand) &&
    Math.hypot(e.clientX - press.x, e.clientY - press.y) > DRAG
  )
    press.drawing = true;
  return {
    ...{ at: pointAt(e, view), turned },
    mode: e.altKey ? 'free' : 'pointer',
    from: press?.drawing ? press.from : undefined,
  };
}
