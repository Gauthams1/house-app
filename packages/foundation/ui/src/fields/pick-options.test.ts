import { expect, it } from 'vitest';
import { offered, optionMatches } from './PickList';
const kitchen = { value: 'R1', label: 'Kitchen and dining', note: 'R1' };

it('finds an option by its words in any order, and by its note', () => {
  expect(optionMatches(kitchen, 'dining kit')).toBe(true);
  expect(optionMatches(kitchen, 'r1')).toBe(true);
  expect(optionMatches(kitchen, 'bath')).toBe(false);
  expect(optionMatches(kitchen, '')).toBe(true);
});

it('offers typed words as a value only where that is allowed and useful', () => {
  expect(offered([kitchen], 'Corten  steel', false)).toEqual([kitchen]);
  expect(offered([kitchen], ' kitchen and dining ', true)).toEqual([kitchen]);
  expect(offered([kitchen], 'Corten  steel ', true)[1]).toEqual({
    value: 'Corten steel',
    label: 'Use “Corten steel”',
  });
});
