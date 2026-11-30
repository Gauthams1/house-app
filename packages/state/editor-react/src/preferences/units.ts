import type { Preferences } from '@house/editor-state';
export function unitFactor(unit: Preferences['units']): number {
  return { m: 1, mm: 1000, ft: 3.280839895 }[unit];
}
export function lengthLabel(metres: number, preferences: Preferences): string {
  return `${(metres * unitFactor(preferences.units)).toFixed(Number(preferences.precision))} ${preferences.units}`;
}
export function areaLabel(area: number, preferences: Preferences): string {
  const factor = preferences.units === 'ft' ? 10.763910417 : 1;
  return `${(area * factor).toFixed(Number(preferences.precision))} ${preferences.units === 'ft' ? 'ft²' : 'm²'}`;
}
