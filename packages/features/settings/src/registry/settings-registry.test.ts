import { expect, it } from 'vitest';
import { defaultPreferences, preferencesSchema } from '@house/editor-state';
import { preferenceField, preferenceFields } from './preference-fields';
import { visibleSettingsSections } from './settings-groups';
const fields = Object.values(preferenceFields).flat();
it('lists each page once, and each preference on one page that is listed', () => {
  const pages = visibleSettingsSections(true).map((section) => section.id);
  expect(new Set(pages).size).toBe(pages.length);
  expect(new Set(fields.map((field) => field.key)).size).toBe(fields.length);
  for (const id of Object.keys(preferenceFields)) expect(pages).toContain(id);
});
it('leaves no preference without a page, except the ones with a control of their own', () => {
  const shown = fields.map((field): string => field.key);
  const missing = Object.keys(defaultPreferences).filter((key) => !shown.includes(key));
  expect(missing.sort()).toEqual([
    'favorites',
    'members',
    'render',
    'reviews',
    'showUnavailable',
  ]);
});
const accepted = (key: string, value: unknown): boolean =>
  preferencesSchema.safeParse({ ...defaultPreferences, [key]: value }).success;
it('names the same limits as the document accepts', () => {
  for (const { key, limits } of fields.filter((field) => field.limits)) {
    const { min = 0, max = 0, step = 1 } = limits ?? {};
    expect([accepted(key, min), accepted(key, max)], key).toEqual([true, true]);
    expect([accepted(key, min - step), accepted(key, max + step)], key).toEqual([
      false,
      false,
    ]);
  }
});
it('offers only values that can be saved', () => {
  for (const { key, options = [] } of fields)
    for (const option of options)
      expect(accepted(key, option), `${key} ${option}`).toBe(true);
});
it('keeps developer mode with the updates, not with the office', () => {
  expect(preferenceFields['about']).toContain(preferenceField('developerMode'));
});
