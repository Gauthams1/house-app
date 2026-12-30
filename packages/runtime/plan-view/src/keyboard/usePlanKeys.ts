import { useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent, RefObject } from 'react';
import { elementDeleted } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { pieceInHand, useEditorDispatch, useWorkspace } from '@house/editor-react';
import { middle } from '../geometry/footprint';
import type { Move } from '../moving/useMove';
import { elementUnder, isField } from '../moving/useSurfacePointer';
import type { PlanCamera } from '../usePlanCamera';
import { elementAfter } from './element-order';
import { planKey } from './plan-keys';
import type { PlanKey } from './plan-keys';
interface Options {
  surface: RefObject<HTMLElement | null>;
  camera: PlanCamera;
  /** The open floor. */
  elements: Element[];
  selected: string;
  select: (id: string) => void;
  move: Move;
  turn: (e: Element) => void;
  /** Puts back what is being moved. */
  cancel: () => void;
}
export interface PlanKeys {
  /** Id of the element that the keyboard is on. */
  mark: string;
  events: {
    onKeyDownCapture: (event: KeyboardEvent<HTMLElement>) => void;
    onKeyUp: (event: KeyboardEvent<HTMLElement>) => void;
    onFocus: (event: FocusEvent<HTMLElement>) => void;
    onBlur: (event: FocusEvent<HTMLElement>) => void;
  };
}
export function usePlanKeys(options: Options): PlanKeys {
  const [mark, setMark] = useState('');
  const act = useKeyActions(options);
  const run = useStepRun(options.move.setDown);
  return {
    mark,
    events: {
      onKeyDownCapture: (event): void => {
        if (isField(event.target) || pieceInHand()) return;
        const key = planKey(event);
        // ⌘Z after the arrow keys takes back all of these steps.
        if (!keepsRun(key, event.key)) run.end();
        const on = elementUnder(event.target, options.elements);
        if (!key || !act(key, on)) return;
        event.preventDefault();
        if (key.does === 'nudge') run.goOn();
        else run.forget();
      },
      onKeyUp: ({ key }): void => {
        if (key === 'Meta' || key === 'Control') run.end();
      },
      onFocus: ({ target }): void => {
        const on = elementUnder(target, options.elements);
        if (on && target.matches(':focus-visible')) setMark(on.id);
      },
      onBlur: ({ target, currentTarget }): void => {
        if (target === currentTarget) delete currentTarget.dataset['by'];
        setMark('');
        run.end();
      },
    },
  };
}
const modifiers = ['Meta', 'Control', 'Shift', 'Alt'];
function keepsRun(does: PlanKey | undefined, key: string): boolean {
  return does?.does === 'nudge' || does?.does === 'cancel' || modifiers.includes(key);
}
/** Without a press for this long, the steps so far become one step to undo. */
const IDLE = 1000;
/** A run of steps with the arrow keys. Its end sets the element down. */
function useStepRun(setDown: () => void): Record<'goOn' | 'end' | 'forget', () => void> {
  const timer = useRef<number | undefined>(undefined);
  const forget = (): void => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };
  const end = (): void => {
    if (!timer.current) return;
    forget();
    setDown();
  };
  return {
    forget,
    end,
    goOn: (): void => {
      forget();
      timer.current = window.setTimeout(end, IDLE);
    },
  };
}
type Act = (key: PlanKey, focused: Element | undefined) => boolean;
/** Does what a key asks for. False when there is nothing to do it with. */
function useKeyActions(options: Options): Act {
  const { surface, camera, elements, selected, select, move, turn, cancel } = options;
  const dispatch = useEditorDispatch();
  const { readOnly } = useWorkspace();
  const go = (next: Element | undefined): void => {
    if (!next) return;
    camera.reveal(middle(next));
    nodeOf(surface, next)?.focus({ preventScroll: true });
  };
  const edit = (key: PlanKey, e: Element): void => {
    if (key.does === 'nudge') move.nudge(e, key.by);
    if (key.does === 'turn') turn(e);
    if (key.does !== 'delete') return;
    surface.current?.focus({ preventScroll: true });
    dispatch(elementDeleted(e.id));
  };
  const actOn = (key: PlanKey, e: Element): void => {
    if (key.does === 'select') select(e.id);
    else if (key.does === 'menu') openMenu(nodeOf(surface, e), surface.current);
    else if (!readOnly) edit(key, e);
  };
  return (key, focused): boolean => {
    if (key.does === 'cancel') {
      if (move.held) cancel();
      return !!move.held;
    }
    // While the pointer carries an element, the other keys wait.
    if (move.held?.byKeys === false) return false;
    const on = focused ?? elements.find((e): boolean => e.id === selected);
    if (key.does === 'go') go(elementAfter(elements, on, key.to));
    else if (on) actOn(key, on);
    return key.does === 'go' || !!on;
  };
}
function nodeOf(
  surface: RefObject<HTMLElement | null>,
  { id }: Element,
): SVGElement | null {
  return (
    surface.current?.querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`) ?? null
  );
}
/** Asks for the menu as a right click in the middle of the element would. */
function openMenu(node: SVGElement | null, surface: HTMLElement | null): void {
  if (!node || !surface) return;
  const [on, view] = [node.getBoundingClientRect(), surface.getBoundingClientRect()];
  const middleOf = (low: number, high: number, start: number, end: number): number =>
    (Math.max(low, start) + Math.min(high, end)) / 2;
  node.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: middleOf(on.left, on.right, view.left, view.right),
      clientY: middleOf(on.top, on.bottom, view.top, view.bottom),
    }),
  );
}
