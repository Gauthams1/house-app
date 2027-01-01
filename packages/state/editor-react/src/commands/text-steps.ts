export type Step = 'undo' | 'redo';
/** A field in which someone writes. */
const TEXT =
  'input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea,[contenteditable=true]';
/** A field that shows what the project holds: nothing is half typed in it. */
const CLEAN = '[data-staged=clean]';
/** The text that was typed in last, and what it said before. */
interface Typed {
  place: Element;
  before: string;
  /** What the last step left there. Redo goes on from it, not from a text that came later. */
  left?: string;
}
let typed: Typed | undefined;
const textOf = (place: Element): string =>
  'value' in place ? String(place.value) : place.textContent;
/** The undo of the page itself. It has no newer way to ask for it. */
function page(): {
  queryCommandEnabled: (step: Step) => boolean;
  execCommand: (step: Step) => boolean;
} {
  return document;
}
/** Remembers what a text said before someone types in it. */
export function followTyping(): () => void {
  const note = ({ target }: Event): void => {
    if (!(target instanceof Element)) return;
    const goesOn = typed?.place === target && !target.matches(CLEAN);
    if (!goesOn) typed = { place: target, before: textOf(target) };
  };
  document.addEventListener('beforeinput', note, true);
  return (): void => {
    document.removeEventListener('beforeinput', note, true);
  };
}
/**
 * The page has one history for all its texts, also for one behind a dialog. So a step is
 * only for the text with the cursor, and goes back no further than what it said before.
 */
function isInText(step: Step): boolean {
  const place = document.activeElement;
  if (!place || typed?.place !== place) return false;
  const text = textOf(place);
  const goesOn = step === 'undo' ? text !== typed.before : text === typed.left;
  return goesOn && page().queryCommandEnabled(step);
}
/**
 * What Undo or Redo is for at this place: what someone is typing comes first, then the
 * project. Nothing, where a text has no such step and shows no value of the project.
 */
export function stepFor(step: Step): 'text' | 'project' | undefined {
  const place = document.activeElement;
  const project = !place?.matches(TEXT) || place.matches(CLEAN);
  if (step === 'undo' && project) return 'project';
  if (isInText(step)) return 'text';
  return project ? 'project' : undefined;
}
/** Takes the step where it belongs. */
export function stepHere(step: Step, ofProject: () => void): void {
  const target = stepFor(step);
  if (target === 'project') {
    typed = undefined;
    ofProject();
  } else if (target === 'text' && typed) {
    page().execCommand(step);
    typed.left = textOf(typed.place);
  }
}
