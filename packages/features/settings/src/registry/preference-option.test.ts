import { expect, it } from 'vitest';
import { preferenceFields } from './preference-fields';
import { preferenceOption } from './preference-option';
const numeric = ['precision', 'sheet'];
it('never shows a raw stored value as a choice', (): void => {
  for (const field of Object.values(preferenceFields).flat()) {
    if (numeric.includes(field.key)) continue;
    for (const value of field.options ?? [])
      expect(preferenceOption(field.key, value), `${field.key}=${value}`).not.toBe(value);
  }
});
it('names units, roles and catalog finishes', (): void => {
  expect(preferenceOption('units', 'mm')).toBe('Millimetres (mm)');
  expect(preferenceOption('role', 'reviewer')).toBe('Reviewer (view only)');
  expect(preferenceOption('scale', '100')).toBe('1:100');
  expect(preferenceOption('undoKey', 'z')).toBe('Z');
});
