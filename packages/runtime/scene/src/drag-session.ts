import type { SceneContext, SceneActions, SpatialViewState } from './scene-types';
import type { DragGesture } from './gesture-model';
import { levelPoint, pick } from './picking';
import type { Hit } from './picking';
import { previewElement, previewTransform } from './preview-transform';
import { moveGesture, validGesture } from './gesture-model';
/** Pixels the pointer may tremble during a click. */
const STILL = 4;
export interface PointerSession {
  ctx: SceneContext;
  state: () => SpatialViewState;
  actions: Pick<SceneActions, 'select' | 'commit' | 'status'>;
  /** Marks the element that a drag would move. */
  point: (id: string) => void;
  press?: Press | undefined;
}
interface Press {
  pointer: number;
  x: number;
  y: number;
  /** What was pressed, '' for nothing. */
  id: string;
  moved: boolean;
  /** Only when this press may move the element. */
  gesture?: DragGesture | undefined;
  /** Height of the point that was grabbed. It stays under the pointer. */
  height: number;
}
/** A drag moves elements in Move, and in Orbit with the command key. */
export function movesElements(session: PointerSession, event: PointerEvent): boolean {
  const { mode, readOnly } = session.state();
  return !readOnly && (mode === 'move' || event.metaKey || event.ctrlKey);
}
export function pointerDown(session: PointerSession, event: PointerEvent): void {
  if (event.button !== 0 || session.press) return;
  const hit = pick(session.ctx, event);
  session.press = {
    pointer: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    id: hit?.id ?? '',
    moved: false,
    gesture: grab(session, event, hit),
    height: hit?.point.y ?? 0,
  };
  if (!session.press.gesture) return;
  session.ctx.controls.enabled = false;
  session.ctx.renderer.domElement.setPointerCapture(event.pointerId);
}
function grab(
  session: PointerSession,
  event: PointerEvent,
  hit: Hit | undefined,
): DragGesture | undefined {
  if (!hit || !movesElements(session, event)) return undefined;
  const { elements, building } = session.state();
  const element = elements.find((e): boolean => e.id === hit.id);
  if (!element) return undefined;
  return {
    pointer: event.pointerId,
    origin: { x: hit.point.x, y: hit.point.z },
    element,
    before: elements,
    latest: element,
    building,
  };
}
export function pointerMove(session: PointerSession, event: PointerEvent): void {
  const { press } = session;
  if (event.pointerId !== press?.pointer) return;
  if (
    !press.moved &&
    Math.hypot(event.clientX - press.x, event.clientY - press.y) < STILL
  )
    return;
  if (!press.moved && press.gesture) session.actions.select(press.id);
  press.moved = true;
  if (press.gesture) drag(session, press.gesture, press.height, event);
}
function drag(
  session: PointerSession,
  gesture: DragGesture,
  height: number,
  event: PointerEvent,
): void {
  if (outdated(session, gesture)) {
    cancelDrag(session);
    return;
  }
  const point = levelPoint(session.ctx, event, height);
  if (!point) return;
  gesture.latest = moveGesture(gesture, point, event.altKey);
  previewElement(session.ctx, gesture.before, gesture.latest);
  const { x, y } = gesture.latest;
  session.actions.status(
    `X ${x.toFixed(2)} m, Y ${y.toFixed(2)} m. Escape puts it back.`,
  );
}
/** The project changed under the drag. Opening the floor of the element is no change. */
function outdated(session: PointerSession, gesture: DragGesture): boolean {
  const { elements, building, readOnly } = session.state();
  return readOnly || elements !== gesture.before || building !== gesture.building;
}
export function pointerUp(session: PointerSession, event: PointerEvent): void {
  const { press } = session;
  if (event.pointerId !== press?.pointer) return;
  release(session);
  if (!press.moved) session.actions.select(press.id);
  else if (press.gesture) drop(session, press.gesture);
}
function drop(session: PointerSession, gesture: DragGesture): void {
  const { ctx, state, actions } = session;
  const fits = validGesture(gesture);
  if (fits && !outdated(session, gesture))
    actions.commit(state().revision, gesture.latest);
  else previewTransform(ctx, state().elements);
  actions.status(fits ? '' : "It doesn't fit there, so it went back.");
}
/** Puts the element back. True when something was being dragged. */
export function cancelDrag(session: PointerSession): boolean {
  const { press } = session;
  release(session);
  if (!press?.gesture || !press.moved) return false;
  previewTransform(session.ctx, session.state().elements);
  session.actions.status('');
  return true;
}
function release(session: PointerSession): void {
  const { press, ctx } = session;
  session.press = undefined;
  ctx.controls.enabled = true;
  const canvas = ctx.renderer.domElement;
  if (press && canvas.hasPointerCapture(press.pointer))
    canvas.releasePointerCapture(press.pointer);
}
