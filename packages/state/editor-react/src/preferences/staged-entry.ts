import type { Preferences } from '@house/editor-state';
import { fieldText, measureText, nudged, parseMeasure, rangeText } from './measure-text';
import type { Range, Unit } from './measure-text';
/** What a staged field needs to show one number and to take a new one. */
export interface StagedEntry {
  shown: string;
  unit: string;
  nudge: (text: string, steps: number) => string;
  /** Uses what was typed. Returns why it could not, and what was kept. */
  commit: (text: string) => string;
}
/** Uses the number. Returns why it could not, or an empty string. */
type Use = (value: number) => string;
interface Measure {
  value: number;
  range: Range;
  set: Use;
  /** An angle. Everything else is a length in the unit a person chose. */
  unit?: Unit | undefined;
}
const refusal = (problem: string, kept: string): string =>
  problem && `${problem} Kept at ${kept}.`;
/** A length or an angle, in the units and with the digits a person chose. */
export function measureEntry(
  { value, range, set, unit: own }: Measure,
  preferences: Preferences,
): StagedEntry {
  const unit = own ?? preferences.units;
  const shown = fieldText(value, unit, preferences);
  const problemWith = (text: string): string => {
    const typed = parseMeasure(text, unit);
    if (typed === undefined) return 'Enter a number.';
    if (typed === parseMeasure(shown, unit)) return '';
    if (typed < range.lo - 1e-6 || typed > range.hi + 1e-6)
      return `${range.why} ${rangeText(range, unit, preferences)}.`;
    return set(typed);
  };
  return {
    ...{ shown, unit },
    nudge: (text, steps): string => nudged(text, steps, unit, preferences),
    commit: (text): string =>
      refusal(problemWith(text), measureText(value, unit, preferences)),
  };
}
interface Count {
  value: number;
  lo: number;
  hi: number;
  set: Use;
  unit?: '%' | undefined;
}
/** A whole number: how many of something, or a percentage. */
export function countEntry({ value, lo, hi, set, unit }: Count): StagedEntry {
  const ends = `${String(lo)} to ${String(hi)}${unit ?? ''}`;
  const read = (text: string): number => Number(text.replace('%', '').trim() || NaN);
  const problemWith = (text: string): string => {
    const typed = read(text);
    if (typed === value) return '';
    const fits = Number.isInteger(typed) && typed >= lo && typed <= hi;
    return fits ? set(typed) : `Enter ${ends}.`;
  };
  return {
    ...{ shown: String(value), unit: unit ?? '' },
    nudge: (text, steps): string =>
      Number.isNaN(read(text)) ? text : String(read(text) + steps),
    commit: (text): string => refusal(problemWith(text), `${String(value)}${unit ?? ''}`),
  };
}
