import { levelElevation } from './building-view';
import type { SceneContext, SceneActions, SpatialViewState } from './scene-types';
import type { DragGesture, Point } from './gesture-model';
import type { Element } from '@house/editor-state';
import { groundPoint, pickedId } from './picking';
import { previewElement, previewTransform } from './preview-transform';
import { moveGesture, validGesture } from './gesture-model';
export interface DragSession {
  ctx: SceneContext;
  state: () => SpatialViewState;
  actions: SceneActions;
  gesture: DragGesture | undefined;
}
export function cancelDrag(session: DragSession): void {
  if (!session.gesture) return;
  previewTransform(session.ctx, session.state().elements);
  session.gesture = undefined;
  session.ctx.controls.enabled = true;
  session.actions.status('Move canceled.');
}
function startDrag(
  session: DragSession,
  event: PointerEvent,
  element: Element,
  origin: Point,
): void {
  const snapshot = session.state();
  session.ctx.controls.enabled = false;
  session.ctx.renderer.domElement.setPointerCapture(event.pointerId);
  session.gesture = {
    pointer: event.pointerId,
    revision: snapshot.revision,
    origin,
    element,
    before: snapshot.elements,
    latest: element,
    building: snapshot.building,
  };
  session.actions.select(element.id);
}
function elementAndSnapshot(
  session: DragSession,
  event: PointerEvent,
): { element: Element; snapshot: SpatialViewState } | undefined {
  const snapshot = session.state();
  const id = pickedId(session.ctx, event);
  const element = snapshot.elements.find((e): boolean => e.id === id);
  return element ? { element, snapshot } : undefined;
}
export function pointerDown(session: DragSession, event: PointerEvent): void {
  if (event.button !== 0 || session.state().mode === 'orbit') return;
  const picked = elementAndSnapshot(session, event);
  if (!picked) return;
  const { element, snapshot } = picked;
  session.actions.select(element.id);
  const dragAllowed =
    !snapshot.readOnly &&
    !inactiveFloor(element, snapshot) &&
    (event.metaKey || event.ctrlKey);
  const origin = dragAllowed
    ? groundPoint(session.ctx, event, levelElevation(element, snapshot))
    : undefined;
  if (!origin) return;
  startDrag(session, event, element, origin);
}
export function pointerMove(session: DragSession, event: PointerEvent): void {
  const gesture = session.gesture;
  if (event.pointerId !== gesture?.pointer) return;
  if (session.state().revision !== gesture.revision || session.state().readOnly) {
    cancelDrag(session);
    return;
  }
  const point = groundPoint(
    session.ctx,
    event,
    levelElevation(gesture.element, session.state()),
  );
  if (!point) return;
  gesture.latest = moveGesture(gesture, point, event.altKey);
  previewElement(session.ctx, gesture.before, gesture.latest);
  session.actions.status(
    `Move ${gesture.element.name} · X ${gesture.latest.x.toFixed(2)} m / Y ${gesture.latest.y.toFixed(2)} m · release to commit`,
  );
}
export function pointerUp(session: DragSession, event: PointerEvent): void {
  const done = session.gesture;
  if (event.pointerId !== done?.pointer) return;
  session.gesture = undefined;
  session.ctx.controls.enabled = true;
  if (
    !session.state().readOnly &&
    session.state().revision === done.revision &&
    validGesture(done)
  )
    session.actions.commit(done.revision, done.latest);
  else previewTransform(session.ctx, session.state().elements);
  session.actions.status(
    validGesture(done) ? 'Move finished.' : 'Move rejected: invalid bounds or doorway.',
  );
  if (session.ctx.renderer.domElement.hasPointerCapture(event.pointerId))
    session.ctx.renderer.domElement.releasePointerCapture(event.pointerId);
}

function inactiveFloor(element: Element, state: SpatialViewState): boolean {
  return !!state.building && (element.levelId ?? 'G') !== state.activeLevel;
}
