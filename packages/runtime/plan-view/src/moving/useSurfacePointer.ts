import { useEffect, useRef } from 'react';
import type { MouseEvent, PointerEvent, RefObject } from 'react';
import type { Element } from '@house/editor-state';
import type { Pan } from '../plan-bounds';
import { toPlot } from '../plan-camera';
import type { PlanCamera } from '../usePlanCamera';
import type { Move } from './useMove';
/** Moving less than this with the button down is still a click, in pixels. */
const DRAG = 4;
interface Press {
  id: number;
  from: Pan;
  last: Pan;
  on: Element | undefined;
  /** ⌘ was held: the element comes along. Without it, the view moves. */
  carries: boolean;
  does: 'nothing' | 'carry' | 'pan';
}
interface Options {
  surface: RefObject<HTMLElement | null>;
  camera: PlanCamera;
  elements: Element[];
  move: Move;
  select: (id: string) => void;
}
type Pointer = PointerEvent<HTMLElement>;
export interface SurfacePointer {
  events: {
    onPointerDown: (event: Pointer) => void;
    onPointerMove: (event: Pointer) => void;
    onPointerUp: (event: Pointer) => void;
    onPointerCancel: () => void;
    onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  };
  /** Puts back what is being carried. */
  cancel: () => void;
}
/** One pointer for the whole drawing: click selects, drag moves the view, ⌘-drag an element. */
export function useSurfacePointer(options: Options): SurfacePointer {
  const press = useRef<Press | undefined>(undefined);
  const { surface, camera, elements, move, select } = options;
  useWheel(surface, camera.zoomBy);
  const letGo = (): void => {
    press.current = undefined;
    surface.current?.removeAttribute('data-drag');
  };
  const cancel = (): void => {
    letGo();
    move.putBack();
  };
  return {
    cancel,
    events: {
      onPointerDown: (event): void => {
        if (isField(event.target)) return;
        // Focus goes to the drawing, not to the element. A menu gives it back to there.
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        // No focus ring for the pointer, also when the last thing used was the keyboard.
        event.currentTarget.dataset['by'] = 'pointer';
        move.say('');
        if (event.button === 0) press.current = pressOf(event, elements);
      },
      onPointerMove: (event): void => {
        const held = press.current;
        if (event.pointerId !== held?.id) return;
        // The button was let go where the drawing could not notice it.
        if (event.buttons === 0) cancel();
        else follow(event, held, options);
      },
      onPointerUp: (event): void => {
        const held = press.current;
        if (event.pointerId !== held?.id) return;
        letGo();
        if (held.does === 'carry') move.setDown();
        if (held.does !== 'pan') select(held.on?.id ?? '');
      },
      onPointerCancel: cancel,
      onContextMenu: (event): void => {
        letGo();
        askForMenu(event, options);
      },
    },
  };
}
/** The menu is about what lies under the pointer. The bare ground has none. */
function askForMenu(event: MouseEvent<HTMLElement>, { elements, select }: Options): void {
  const on = elementUnder(event.target, elements);
  if (on) {
    select(on.id);
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}
export function isField(target: EventTarget): boolean {
  return target instanceof HTMLElement && !!target.closest('input,button');
}
/** The element that something on the drawing belongs to. */
export function elementUnder(
  target: EventTarget,
  elements: Element[],
): Element | undefined {
  const node = target instanceof globalThis.Element ? target : undefined;
  const id = node?.closest('.plan-element')?.getAttribute('data-id');
  return elements.find((e): boolean => e.id === id);
}
function placeOf(event: Pointer): Pan {
  const { left, top } = event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - left, y: event.clientY - top };
}
function pressOf(event: Pointer, elements: Element[]): Press {
  const on = elementUnder(event.target, elements);
  const from = placeOf(event);
  const carries = !!on && (event.metaKey || event.ctrlKey);
  return { id: event.pointerId, from, last: from, on, carries, does: 'nothing' };
}
function follow(event: Pointer, press: Press, { camera, move }: Options): void {
  const at = placeOf(event);
  if (press.does === 'nothing') {
    if (Math.hypot(at.x - press.from.x, at.y - press.from.y) < DRAG) return;
    press.does = press.carries ? 'carry' : 'pan';
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset['drag'] = press.does;
  }
  if (press.does === 'carry' && press.on) {
    const [from, to] = [toPlot(camera, press.from), toPlot(camera, at)];
    move.carry(press.on, { x: to.x - from.x, y: to.y - from.y }, event.altKey);
  } else camera.panBy(at.x - press.last.x, at.y - press.last.y);
  press.last = at;
}
const WHEEL_FACTOR = 0.0015;
/** One wheel event may not jump more than this many notches. */
const MAX_DELTA = 240;
function useWheel(
  surface: RefObject<HTMLElement | null>,
  zoomBy: PlanCamera['zoomBy'],
): void {
  useEffect((): (() => void) | undefined => {
    const element = surface.current;
    if (!element) return undefined;
    const wheel = (event: WheelEvent): void => {
      event.preventDefault();
      const { left, top } = element.getBoundingClientRect();
      const delta = Math.max(-MAX_DELTA, Math.min(MAX_DELTA, event.deltaY));
      const at = { x: event.clientX - left, y: event.clientY - top };
      zoomBy(Math.exp(-delta * WHEEL_FACTOR), at);
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return (): void => {
      element.removeEventListener('wheel', wheel);
    };
  }, [surface, zoomBy]);
}
