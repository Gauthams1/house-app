import { expect, it } from 'vitest';
import { referenceVilla } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { planHint, planHints } from './plan-hint';
import type { PlanSituation } from './plan-hint';
const { elements } = referenceVilla('Villa');
const get = (id: string): Element => {
  const e = elements.find((o) => o.id === id);
  if (!e) throw new Error(`No element ${id}`);
  return e;
};
const calm: PlanSituation = {
  ...{ readOnly: false, hand: undefined, isNamed: true, isEmpty: false },
  ...{ problem: undefined, moving: undefined, marked: undefined, selected: undefined },
};
const say = (over: Partial<PlanSituation>): string | undefined =>
  planHints({ ...calm, ...over })[0];

it('says what is happening now before what could be done', () => {
  const all = { selected: get('D4'), marked: get('G2'), moving: 'drag' as const };
  const problem = 'A room has to stay inside the house.';
  const hand = ['Click to set it down. Escape cancels.', 'Click to set it down.'];
  expect(say({ ...all, hand, problem })).toBe(problem);
  expect(say({ ...all, hand })).toBe(hand[0]);
  expect(say(all)).toBe('Release to set it down. Escape puts it back.');
  expect(say({ ...all, moving: { at: 'Moved by 0.30 m.' } })).toBe(
    'Moved by 0.30 m. Escape puts it back.',
  );
  expect(say({ ...all, moving: undefined })).toBe('Bedroom 2. Enter selects.');
  expect(say({ selected: get('D4') })).toMatch(/^⌘-drag slides it along the wall\./);
  expect(say({})).toMatch(/^Click an element to change it\./);
});
it('does not name what the Selection panel names, and names it without the panel', () => {
  expect(say({ selected: get('I5'), isNamed: false })).toBe('Bedroom 2 bed · Furniture');
  expect(say({ selected: get('I5') })).not.toContain('Bedroom');
  expect(say({ selected: get('G2'), marked: get('G2') })).toMatch(/^⌘-drag moves/);
});
it('offers no change to people who can only look', () => {
  const reader = { readOnly: true, selected: get('D4') };
  expect(say(reader)).toBe('View only. Drag to move the view, scroll to zoom.');
  expect(say({ ...reader, isNamed: false })).toMatch(/ · Door$/);
});
it('asks nobody to click an element on an empty floor', () => {
  expect(say({ isEmpty: true })).toBe('Drag to move the view, scroll to zoom.');
  expect(say({ isEmpty: true, readOnly: true })).toMatch(/^View only\. Drag to move/);
});
it('never says more than 60 characters about any element', () => {
  const long = { ...get('I5'), name: 'A very long name that somebody pasted '.repeat(4) };
  const said = [...elements, long].flatMap((e) => [
    ...planHints({ ...calm, selected: e }),
    ...planHints({ ...calm, selected: e, isNamed: false }).slice(1),
    ...planHints({ ...calm, marked: e }),
  ]);
  expect(said.filter((text) => text.length > 60)).toEqual([]);
});
it('takes the longest sentence that fits, or none', () => {
  const { selected } = { selected: get('D4') };
  const at = (room: number): string => planHint({ ...calm, selected }, room);
  expect(at(400)).toBe('⌘-drag slides it along the wall. Click a figure to type.');
  expect(at(250)).toBe('⌘-drag slides it along the wall.');
  expect(at(60)).toBe('');
});
it('keeps the reason when there is no room for what the value is now', () => {
  const problem = 'This wall has room for 0.40 to 4.65 m. Kept at 0.90 m.';
  expect(planHint({ ...calm, problem }, 300)).toBe(
    'This wall has room for 0.40 to 4.65 m.',
  );
});
