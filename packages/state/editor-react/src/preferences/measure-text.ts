import type { Preferences } from '@house/editor-state';
import { unitFactor } from './units';
export type Unit = Preferences['units'] | '°';
export interface Range {
  /** Begins the sentence that names the range: "This wall has room for". */
  why: string;
  lo: number;
  hi: number;
}
/** One centimetre: the smallest size, and the least that has to stay free. */
export const LEAST = 0.01;
export function range(why: string, lo: number, hi: number): Range {
  return { why, lo, hi: Math.max(lo, hi) };
}
/** Metres in one of each unit that may be typed behind a number. */
const metresIn: Record<string, number> = { m: 1, cm: 0.01, mm: 0.001, ft: 0.3048 };
const measure = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*(m|cm|mm|ft|°)?$/i;
const tidy = (value: number): number => Math.round(value * 1e6) / 1e6;
const digitsOf = (preferences: Preferences): number => Number(preferences.precision);
const minus = (text: string): string => text.replace('-', '−');
/** Reads "0.9", "0,9", "90 cm" or "900mm" as metres, or degrees in a field for angles. */
export function parseMeasure(text: string, unit: Unit): number | undefined {
  const found = measure.exec(text.trim().replace(',', '.').replace('−', '-'));
  if (!found) return undefined;
  const typed = found[2]?.toLowerCase() ?? unit;
  if (unit === '°' || typed === '°') return typed === unit ? Number(found[1]) : undefined;
  return tidy(Number(found[1]) * (metresIn[typed] ?? 1));
}
/** The number for a field, in the unit and with the digits a person chose. */
export function fieldText(value: number, unit: Unit, preferences: Preferences): string {
  const factor = unit === '°' ? 1 : unitFactor(unit);
  const text = (value * factor).toFixed(digitsOf(preferences));
  return Number(text) === 0 ? text.replace('-', '') : text;
}
/** The number with its unit, for sentences and facts: "0.90 m", "−3.30 m", "90.00°". */
export function measureText(value: number, unit: Unit, preferences: Preferences): string {
  const text = minus(fieldText(value, unit, preferences));
  return unit === '°' ? `${text}°` : `${text} ${unit}`;
}
/** "0.40 to 3.75 m". Rounded inwards, so that both ends can be typed. */
export function rangeText(range: Range, unit: Unit, preferences: Preferences): string {
  const factor = unit === '°' ? 1 : unitFactor(unit);
  const least = unit === 'm' || unit === 'ft' ? 2 : 0;
  let digits = unit === '°' ? 0 : Math.max(digitsOf(preferences), least);
  let ends = roundedInwards(range, factor, digits);
  while (ends[0] > ends[1] && digits < 6) ends = roundedInwards(range, factor, ++digits);
  const [lo, hi] = ends.map((end): string => minus(end.toFixed(digits)));
  return `${String(lo)} to ${String(hi)}${unit === '°' ? '°' : ` ${unit}`}`;
}
function roundedInwards(
  { lo, hi }: Range,
  factor: number,
  digits: number,
): [number, number] {
  const scale = factor * 10 ** digits;
  const tick = 10 ** digits;
  return [Math.ceil(lo * scale - 1e-4) / tick, Math.floor(hi * scale + 1e-4) / tick];
}
const steps: Record<Unit, number> = { m: 0.1, mm: 100, ft: 0.5, '°': 15 };
/** The text after an arrow key; unreadable text stays as it is. */
export function nudged(
  text: string,
  count: number,
  unit: Unit,
  preferences: Preferences,
): string {
  const typed = parseMeasure(text, unit);
  if (typed === undefined) return text;
  const factor = unit === '°' ? 1 : unitFactor(unit);
  return fieldText(typed + (count * steps[unit]) / factor, unit, preferences);
}
