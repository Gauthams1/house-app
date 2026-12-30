import { useMemo } from 'react';
import type { RefObject } from 'react';
import { elementChanged } from '@house/editor-state';
import type { Element, Preferences } from '@house/editor-state';
import {
  useEditorDispatch,
  useHand,
  usePreferences,
  useVisibleWorkspace,
  useWorkspace,
} from '@house/editor-react';
import type { Box } from '@house/project-model';
import { fits, refusal } from './figures/apply-figure';
import { coverOnScreen } from './figures/in-the-way';
import { measureText } from './figures/measure';
import { usePlanFigures } from './figures/usePlanFigures';
import type { PlanFiguresState } from './figures/usePlanFigures';
import { usePlanKeys } from './keyboard/usePlanKeys';
import type { PlanKeys } from './keyboard/usePlanKeys';
import { canTurn, quarterTurn } from './moving/quarter-turn';
import { useMove } from './moving/useMove';
import type { Held, Move } from './moving/useMove';
import { useSurfacePointer } from './moving/useSurfacePointer';
import type { SurfacePointer } from './moving/useSurfacePointer';
import { pixelsPerMetre } from './plan-camera';
import type { PlanSituation } from './strip/plan-hint';
import type { PlanCamera } from './usePlanCamera';
interface Options {
  surface: RefObject<HTMLElement | null>;
  camera: PlanCamera;
  selected: string;
  select: (id: string) => void;
}
export interface PlanEditor {
  /** The open floor, with an element that is being moved where it is held now. */
  elements: Element[];
  selected: Element | undefined;
  /** The element that the arrow keys are on. */
  marked: Element | undefined;
  held: Held | undefined;
  figures: PlanFiguresState;
  /** What names must not cover, in pixels: the figures and the selected element. */
  avoid: Box[];
  /** Handlers of the element that holds the drawing. */
  events: PlanKeys['events'] & SurfacePointer['events'];
  /** What the strip can say, except about the piece in hand and about other panels. */
  situation: Omit<PlanSituation, 'hand' | 'isNamed'>;
  /** Turns an element by 90°, if this kind of element can turn. */
  turn: (e: Element) => void;
}
/** Changing the house on its plan: selecting, moving, measuring, by pointer and by keyboard. */
export function usePlanEditor(options: Options): PlanEditor {
  const { camera } = options;
  const { elements } = useVisibleWorkspace();
  const move = useMove(pixelsPerMetre(camera));
  const { mark, ...acts } = useActs(options, elements, move);
  const seen = move.held?.elements ?? elements;
  const hand = !!useHand();
  const selected = found(seen, hand ? '' : (move.held?.next.id ?? options.selected));
  const marked = found(seen, mark);
  const figures = usePlanFigures({
    ...{ element: selected, elements: seen, view: camera },
    isMoving: !!move.held,
  });
  return {
    ...{ elements: seen, selected, marked, held: move.held, figures, ...acts },
    avoid: useCovered(selected, figures.boxes, camera),
    situation: {
      ...{ ...useSaying(move, figures), marked, selected },
      isEmpty: elements.length === 0,
    },
  };
}
function found(elements: Element[], id: string): Element | undefined {
  return elements.find((e): boolean => e.id === id);
}
function useCovered(
  selected: Element | undefined,
  figures: Box[],
  view: PlanCamera,
): Box[] {
  return useMemo((): Box[] => {
    const own = selected && coverOnScreen(selected, view);
    return own ? [...figures, own] : figures;
  }, [selected, figures, view]);
}
function useActs(
  options: Options,
  elements: Element[],
  move: Move,
): Pick<PlanEditor, 'events' | 'turn'> & { mark: string } {
  const turn = useTurn(move.say);
  const { cancel, events } = useSurfacePointer({ ...options, elements, move });
  const keys = usePlanKeys({ ...options, elements, move, turn, cancel });
  return { turn, mark: keys.mark, events: { ...events, ...keys.events } };
}
function useTurn(say: Move['say']): (e: Element) => void {
  const { elements, building, readOnly } = useWorkspace();
  const dispatch = useEditorDispatch();
  return (e): void => {
    if (readOnly || !canTurn(e)) return;
    const next = quarterTurn(e);
    if (fits(next, elements, building)) dispatch(elementChanged(next));
    else say(refusal(e));
  };
}
function useSaying(
  { held, note }: Move,
  { reason }: PlanFiguresState,
): Pick<PlanSituation, 'problem' | 'moving' | 'readOnly'> {
  const preferences = usePreferences();
  return {
    readOnly: useWorkspace().readOnly,
    problem: held?.reason ?? reason ?? (note || undefined),
    moving: held && (held.byKeys ? { at: distanceText(held, preferences) } : 'drag'),
  };
}
function distanceText({ from, next }: Held, preferences: Preferences): string {
  const distance = Math.hypot(next.x - from.x, next.y - from.y);
  return `Moved by ${measureText(distance, preferences)} ${preferences.units}.`;
}
