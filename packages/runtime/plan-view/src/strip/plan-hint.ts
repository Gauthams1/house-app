import type { Element } from '@house/editor-state';
import { kindOf } from '../keyboard/element-label';
/** What is going on at the drawing, as far as the sentence below it needs it. */
export interface PlanSituation {
  readOnly: boolean;
  /** What there is to say about the piece in hand, best first. */
  hand: string[] | undefined;
  /** Why something is not possible. */
  problem: string | undefined;
  /** An element is on its way. With the arrow keys, this says where it is now. */
  moving: 'drag' | { at: string } | undefined;
  /** The element that the arrow keys are on. */
  marked: Element | undefined;
  selected: Element | undefined;
  /** The Selection panel is open and shows the name. */
  isNamed: boolean;
  /** Nothing is on this floor, so there is nothing to click. */
  isEmpty: boolean;
}
/** Sentences for the strip, at most 60 characters long, the best one first. */
export function planHints(s: PlanSituation): string[] {
  if (s.problem) return shortened(s.problem);
  if (s.hand) return s.hand;
  if (s.moving === 'drag')
    return ['Release to set it down. Escape puts it back.', 'Release to set it down.'];
  if (s.moving) return [`${s.moving.at} Escape puts it back.`, s.moving.at];
  return forElement(s) ?? forNothing(s);
}
function forElement(s: PlanSituation): string[] | undefined {
  const { marked, selected: e } = s;
  if (marked && marked.id !== e?.id)
    return [`${nameOf(marked)}. Enter selects.`, nameOf(marked)];
  if (!e) return undefined;
  if (!s.isNamed) return [`${nameOf(e)} · ${kindOf(e)}`, nameOf(e)];
  return s.readOnly ? undefined : changing(e);
}
const LONGEST_NAME = 42;
function nameOf({ name }: Element): string {
  return name.length > LONGEST_NAME ? `${name.slice(0, LONGEST_NAME - 1)}…` : name;
}
/** A sentence with what is wrong, and one with what the value is now. */
function shortened(problem: string): string[] {
  const [first = problem] = problem.split(/(?<=\.) (?=[A-Z])/);
  return [problem, first];
}
const LOOK = 'Drag to move the view, scroll to zoom.';
function forNothing({ readOnly, isEmpty }: PlanSituation): string[] {
  if (readOnly) return [`View only. ${LOOK}`, 'View only'];
  if (isEmpty) return [LOOK, 'Drag to move the view.'];
  return [
    'Click an element to change it. Drag to move the view.',
    'Click an element to change it.',
  ];
}
function changing(e: Element): string[] {
  if (e.opening)
    return [
      '⌘-drag slides it along the wall. Click a figure to type.',
      '⌘-drag slides it along the wall.',
    ];
  if (e.kind === 'room')
    return [
      '⌘-drag moves the room. Click a figure to type a size.',
      '⌘-drag moves the room.',
    ];
  return ['⌘-drag moves it in steps of 0.10 m.', '⌘-drag moves it.'];
}
/** Width of a letter of the strip's text, on average and with some to spare, in pixels. */
const LETTER = 5.7;
/** The best sentence that this many pixels have room for, or none. */
export function planHint(situation: PlanSituation, room: number): string {
  return planHints(situation).find((text) => text.length * LETTER <= room) ?? '';
}
