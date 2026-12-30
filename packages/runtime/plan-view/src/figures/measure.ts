import { unitFactor } from '@house/editor-react';
import type { Preferences } from '@house/editor-state';
const metresPer = { m: 1, cm: 0.01, mm: 0.001, ft: 0.3048 };
const pattern = /^([-−+]?(?:\d+[.,]?\d*|[.,]\d+))\s*(mm|cm|m|ft)?$/i;
/** What a person typed, in metres. A bare number is read in the preferred unit. */
export function parseMeasure(
  text: string,
  preferred: Preferences['units'],
): number | undefined {
  const [, number, given] = pattern.exec(text.trim()) ?? [];
  if (!number) return undefined;
  const unit = (given?.toLowerCase() ?? preferred) as keyof typeof metresPer;
  const value = Number(number.replace(',', '.').replace('−', '-')) * metresPer[unit];
  return Math.round(value * 1e5) / 1e5;
}
type Format = Pick<Preferences, 'units' | 'precision'>;
/** Millimetres need no decimals. */
function digits({ units, precision }: Format): number {
  return units === 'mm' ? 0 : Number(precision);
}
/** The smallest difference that shows, in metres. */
export function displayStep(format: Format): number {
  return 10 ** -digits(format) / unitFactor(format.units);
}
/** A measure as a bare number in the preferred unit. */
export function measureText(metres: number, format: Format): string {
  return (metres * unitFactor(format.units))
    .toFixed(digits(format))
    .replace(/^-(0(?:\.0+)?)$/, '$1');
}
