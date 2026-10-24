import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import type { Element, AppDispatch, RootState } from '@house/editor-state';
import { spatialGestureCommitted } from '@house/editor-state';
import { changedElements } from '@house/project-model';
import { moveGesture, validGesture } from '@house/scene';
import type { DragGesture, Point } from '@house/scene';
export interface PlanDragContext {
  state: RootState['workspace'];
  gesture: RefObject<DragGesture | undefined>;
  select: (id: string) => void;
  dispatch: AppDispatch;
  preview: (elements: Element[] | undefined) => void;
  status: (message: string) => void;
}
export function screenPoint(event: ReactPointerEvent<SVGGElement>): Point | undefined {
  const matrix = event.currentTarget.ownerSVGElement
    ?.querySelector<SVGGElement>('[data-model-space]')
    ?.getScreenCTM();
  if (!matrix) return undefined;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  return { x: point.x / 50, y: point.y / 50 };
}
export function cancelPlan(ctx: PlanDragContext): void {
  ctx.gesture.current = undefined;
  ctx.preview(undefined);
  ctx.status('Move canceled.');
}
export function startPlan(
  ctx: PlanDragContext,
  event: ReactPointerEvent<SVGGElement>,
  element: Element,
): void {
  if (event.button !== 0) return;
  ctx.select(element.id);
  if (ctx.state.readOnly || !(event.metaKey || event.ctrlKey)) return;
  const origin = screenPoint(event);
  if (!origin) return;
  event.preventDefault();
  event.currentTarget.setPointerCapture(event.pointerId);
  ctx.gesture.current = {
    pointer: event.pointerId,
    revision: ctx.state.revision,
    origin,
    element,
    before: ctx.state.elements,
    latest: element,
    building: ctx.state.building,
  };
}
export function movePlan(
  ctx: PlanDragContext,
  event: ReactPointerEvent<SVGGElement>,
): void {
  const drag = ctx.gesture.current;
  if (event.pointerId !== drag?.pointer) return;
  if (ctx.state.readOnly || ctx.state.revision !== drag.revision) {
    cancelPlan(ctx);
    return;
  }
  const point = screenPoint(event);
  if (!point) return;
  drag.latest = moveGesture(drag, point, event.altKey);
  ctx.preview(changedElements(drag.before, drag.latest));
  ctx.status(
    `${drag.element.name} · X ${drag.latest.x.toFixed(2)} / Y ${drag.latest.y.toFixed(2)} m · Escape cancels`,
  );
}
export function endPlan(
  ctx: PlanDragContext,
  event: ReactPointerEvent<SVGGElement>,
): void {
  const drag = ctx.gesture.current;
  if (event.pointerId !== drag?.pointer) return;
  if (validGesture(drag))
    ctx.dispatch(
      spatialGestureCommitted({ revision: drag.revision, element: drag.latest }),
    );
  ctx.status(
    validGesture(drag) ? 'Move finished.' : 'Move rejected: invalid bounds or doorway.',
  );
  ctx.gesture.current = undefined;
  ctx.preview(undefined);
  if (event.currentTarget.hasPointerCapture(event.pointerId))
    event.currentTarget.releasePointerCapture(event.pointerId);
}
