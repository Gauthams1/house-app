import type { SceneContext, SceneActions, SpatialViewState } from './scene-types';
import { cancelDrag, pointerDown, pointerMove, pointerUp } from './drag-session';
import type { DragSession } from './drag-session';
export function bindPointer(
  ctx: SceneContext,
  state: () => SpatialViewState,
  actions: SceneActions,
): () => void {
  const session: DragSession = { ctx, state, actions, gesture: undefined };
  const down = (event: PointerEvent): void => {
    pointerDown(session, event);
  };
  const move = (event: PointerEvent): void => {
    pointerMove(session, event);
  };
  const up = (event: PointerEvent): void => {
    pointerUp(session, event);
  };
  const cancel = (): void => {
    cancelDrag(session);
  };
  const key = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') cancel();
  };
  return installListeners(ctx.renderer.domElement, { down, move, up, cancel, key });
}
interface Handlers {
  down: (e: PointerEvent) => void;
  move: (e: PointerEvent) => void;
  up: (e: PointerEvent) => void;
  cancel: () => void;
  key: (e: KeyboardEvent) => void;
}
function installListeners(canvas: HTMLCanvasElement, h: Handlers): () => void {
  canvas.addEventListener('pointerdown', h.down, true);
  canvas.addEventListener('pointermove', h.move);
  canvas.addEventListener('pointerup', h.up);
  canvas.addEventListener('pointercancel', h.cancel);
  window.addEventListener('keydown', h.key);
  return (): void => {
    h.cancel();
    canvas.removeEventListener('pointerdown', h.down, true);
    canvas.removeEventListener('pointermove', h.move);
    canvas.removeEventListener('pointerup', h.up);
    canvas.removeEventListener('pointercancel', h.cancel);
    window.removeEventListener('keydown', h.key);
  };
}
