import { expect, it, vi } from 'vitest';
import { defaultPreferences } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { range } from './measure-text';
import { countEntry, measureEntry } from './staged-entry';
const metres: Preferences = { ...defaultPreferences, units: 'm', precision: '2' };
const taken = (): string => '';
const width = { value: 5, range: range('A room can be', 1, 20), set: taken };
it('shows a length in the unit and digits that a person chose', () => {
  expect(measureEntry(width, metres)).toMatchObject({ shown: '5.00', unit: 'm' });
  const feet: Preferences = { ...metres, units: 'ft' };
  expect(measureEntry(width, feet)).toMatchObject({ shown: '16.40', unit: 'ft' });
});
it('uses what fits, and says nothing', () => {
  const set = vi.fn(taken);
  const entry = measureEntry({ ...width, set }, metres);
  expect(entry.commit('4,5')).toBe('');
  expect(entry.commit('450 cm')).toBe('');
  expect(set.mock.calls).toEqual([[4.5], [4.5]]);
  expect(entry.commit('5.00')).toBe('');
  expect(set).toHaveBeenCalledTimes(2);
});
it('says why it cannot use the rest, and what it kept', () => {
  const entry = measureEntry(width, metres);
  expect(entry.commit('wide')).toBe('Enter a number. Kept at 5.00 m.');
  expect(entry.commit('25')).toBe('A room can be 1.00 to 20.00 m. Kept at 5.00 m.');
  const refused = measureEntry({ ...width, set: () => 'It is taken.' }, metres);
  expect(refused.commit('6')).toBe('It is taken. Kept at 5.00 m.');
});
it('reads angles as degrees', () => {
  const north = { value: 90, range: range('Enter', 0, 360), set: taken };
  const entry = measureEntry({ ...north, unit: '°' }, metres);
  expect(entry.shown).toBe('90.00');
  expect(entry.commit('400')).toBe('Enter 0 to 360°. Kept at 90.00°.');
});
it('counts in whole numbers', () => {
  const set = vi.fn(taken);
  const entry = countEntry({ value: 8, lo: 1, hi: 50, set });
  expect(entry.commit('12')).toBe('');
  expect(set).toHaveBeenCalledWith(12);
  expect(entry.commit('2.5')).toBe('Enter 1 to 50. Kept at 8.');
  expect(entry.commit('')).toBe('Enter 1 to 50. Kept at 8.');
  expect(entry.nudge('12', -1)).toBe('11');
  const haze = countEntry({ value: 35, lo: 0, hi: 100, set, unit: '%' });
  expect(haze.commit('120%')).toBe('Enter 0 to 100%. Kept at 35%.');
});
