import { draggedElement, changedElements, projectFileSchema } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from '@house/editor-state';
export interface Point {
  x: number;
  y: number;
}
export interface DragGesture {
  pointer: number;
  revision: number;
  origin: Point;
  element: Element;
  before: Element[];
  latest: Element;
  building?: Building | undefined;
}
export function moveGesture(
  gesture: DragGesture,
  point: Point,
  unsnapped: boolean,
): Element {
  const x = gesture.element.x + point.x - gesture.origin.x;
  const y = gesture.element.y + point.y - gesture.origin.y;
  return draggedElement(
    gesture.element,
    { x: unsnapped ? x : snap(x), y: unsnapped ? y : snap(y) },
    gesture.before,
  );
}
function snap(value: number): number {
  return Math.round(value * 10) / 10;
}
export function validGesture(gesture: DragGesture): boolean {
  return projectFileSchema.safeParse({
    version: 1,
    name: 'Gesture',
    building: gesture.building,
    elements: changedElements(gesture.before, gesture.latest),
  }).success;
}
