import { MOUSE, TOUCH } from 'three';
import type { SceneContext, SpatialViewState } from './scene-types';
import {
  cancelDrag,
  movesElements,
  pointerDown,
  pointerMove,
  pointerUp,
} from './drag-session';
import type { PointerSession } from './drag-session';
import { pick } from './picking';
/** The left button turns the view in Orbit and shifts it in Move, the right one swaps. */
export function pointerMode(
  { controls }: Pick<SceneContext, 'controls'>,
  mode: SpatialViewState['mode'],
): void {
  const orbit = mode === 'orbit';
  controls.mouseButtons = {
    LEFT: orbit ? MOUSE.ROTATE : MOUSE.PAN,
    MIDDLE: MOUSE.DOLLY,
    RIGHT: orbit ? MOUSE.PAN : MOUSE.ROTATE,
  };
  controls.touches.ONE = orbit ? TOUCH.ROTATE : TOUCH.PAN;
}
export function bindPointer(session: PointerSession): () => void {
  const canvas = session.ctx.renderer.domElement;
  const hover = hovering(session);
  const listeners = new AbortController();
  const { signal } = listeners;
  // Before the camera controls, which would take the drag.
  const press = (event: PointerEvent): void => {
    pointerDown(session, event);
  };
  canvas.addEventListener('pointerdown', press, { signal, capture: true });
  const during: Partial<Record<keyof HTMLElementEventMap, (e: PointerEvent) => void>> = {
    pointermove: (event) => {
      pointerMove(session, event);
      hover.at(event);
    },
    pointerup: (event) => {
      pointerUp(session, event);
    },
    pointerleave: hover.leave,
    pointercancel: () => cancelDrag(session),
  };
  for (const [name, act] of Object.entries(during))
    canvas.addEventListener(name, act as (event: Event) => void, { signal });
  window.addEventListener('keydown', escaping(session), { signal, capture: true });
  return (): void => {
    hover.leave();
    cancelDrag(session);
    listeners.abort();
  };
}
function escaping(session: PointerSession): (event: KeyboardEvent) => void {
  return (event): void => {
    if (event.key === 'Escape' && cancelDrag(session)) event.preventDefault();
  };
}
/** Looks once per frame at what lies under the pointer, and only when a drag would move it. */
function hovering(session: PointerSession): {
  at: (event: PointerEvent) => void;
  leave: () => void;
} {
  const canvas = session.ctx.renderer.domElement;
  let frame = 0;
  const show = (id: string): void => {
    canvas.dataset['over'] = id ? 'element' : '';
    session.point(id);
  };
  const leave = (): void => {
    cancelAnimationFrame(frame);
    frame = 0;
    show('');
  };
  return {
    leave,
    at: (event): void => {
      if (session.press) return;
      if (!movesElements(session, event)) {
        leave();
        return;
      }
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame((): void => {
        frame = 0;
        show(pick(session.ctx, event)?.id ?? '');
      });
    },
  };
}
