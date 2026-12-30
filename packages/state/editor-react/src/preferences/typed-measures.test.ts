import { describe, expect, it, vi } from 'vitest';
import { createEditorStore } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import {
  fieldText,
  measureText,
  nudged,
  parseMeasure,
  range,
  rangeText,
} from './measure-text';
import { countEntry, measureEntry } from './staged-entry';
const preferences = (more: Partial<Preferences> = {}): Preferences => ({
  ...createEditorStore().getState().preferences,
  ...more,
});
const metric = preferences();
const feet = preferences({ units: 'ft', precision: '1' });

it.each([
  ['0.9', 0.9],
  ['0,9', 0.9],
  [' .5 ', 0.5],
  ['3.', 3],
  ['90 cm', 0.9],
  ['900mm', 0.9],
  ['900 MM', 0.9],
  ['−3.3 m', -3.3],
  ['3 ft', 0.9144],
])('reads %s as %d m', (text, metres) => {
  expect(parseMeasure(text, 'm')).toBeCloseTo(metres);
});

it('takes a bare number in the unit that a person chose', () => {
  expect(parseMeasure('900', 'mm')).toBe(0.9);
  expect(parseMeasure('90 cm', 'mm')).toBe(0.9);
  expect(parseMeasure('45', '°')).toBe(45);
  expect(parseMeasure('45°', '°')).toBe(45);
});

it.each(['', 'wide', '1.2.3', '4 yd', '2 x 3', '1e3', '-'])('refuses "%s"', (text) => {
  expect(parseMeasure(text, 'm')).toBeUndefined();
});

it('does not mix lengths and angles', () => {
  expect(parseMeasure('45°', 'm')).toBeUndefined();
  expect(parseMeasure('2 m', '°')).toBeUndefined();
});

it('writes numbers in the chosen unit and digits, without a minus before zero', () => {
  expect(fieldText(0.9, 'm', metric)).toBe('0.90');
  expect(fieldText(0.9, 'mm', preferences({ precision: '0' }))).toBe('900');
  expect(fieldText(1, 'ft', feet)).toBe('3.3');
  expect(fieldText(-0.001, 'm', metric)).toBe('0.00');
  expect(measureText(-3.3, 'm', metric)).toBe('−3.30 m');
  expect(measureText(90, '°', metric)).toBe('90.00°');
});

it('steps with the arrow keys and leaves words alone', () => {
  expect(nudged('0.90', 1, 'm', metric)).toBe('1.00');
  expect(nudged('90 cm', -1, 'm', metric)).toBe('0.80');
  expect(nudged('3', 10, 'ft', feet)).toBe('8.0');
  expect(nudged('0', -1, '°', metric)).toBe('-15.00');
  expect(nudged('wide', 1, 'm', metric)).toBe('wide');
});

describe('a range', () => {
  it('is rounded inwards, so that both ends can be typed', () => {
    expect(rangeText(range('', 0.081, 3.749), 'm', metric)).toBe('0.09 to 3.74 m');
    expect(rangeText(range('', -360, 360), '°', metric)).toBe('−360 to 360°');
  });
  it('gains digits rather than ending before it begins', () => {
    expect(rangeText(range('', 3.2049, 3.2049), 'm', metric)).toBe('3.2049 to 3.2049 m');
  });
});

const wall = range('This wall has room for', 0.01, 4.65);
const width = (set: (value: number) => string): ReturnType<typeof measureEntry> =>
  measureEntry({ value: 0.9, range: wall, set }, metric);
const accept = (): string => '';

it('uses a length in metres, whatever unit was typed', () => {
  const set = vi.fn(accept);
  expect(width(set).commit('95 cm')).toBe('');
  expect(set).toHaveBeenCalledExactlyOnceWith(0.95);
});

it('says why a length is refused and what was kept', () => {
  expect(width(accept).commit('9')).toBe(
    'This wall has room for 0.01 to 4.65 m. Kept at 0.90 m.',
  );
  expect(width(accept).commit('wide')).toBe('Enter a number. Kept at 0.90 m.');
  expect(width(() => 'A pipe is in the way.').commit('1')).toBe(
    'A pipe is in the way. Kept at 0.90 m.',
  );
});

it('changes nothing when the same number is typed in another way', () => {
  const set = vi.fn(accept);
  expect(width(set).commit('900 mm')).toBe('');
  expect(set).not.toHaveBeenCalled();
});

it('counts in whole numbers within the limits', () => {
  const set = vi.fn(accept);
  const plants = countEntry({ value: 12, lo: 1, hi: 60, set });
  expect(plants.commit('2.5')).toBe('Enter 1 to 60. Kept at 12.');
  expect(plants.commit('')).toBe('Enter 1 to 60. Kept at 12.');
  expect(plants.nudge('12', -10)).toBe('2');
  expect(plants.commit('20')).toBe('');
  expect(set).toHaveBeenCalledExactlyOnceWith(20);
  expect(countEntry({ value: 5, lo: 0, hi: 9, set, unit: '%' }).commit('8 %')).toBe('');
});
