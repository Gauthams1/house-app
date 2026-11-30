import { expect, it } from 'vitest';
import { preferenceFields } from '../registry/preference-fields';
import { settingsGroups, settingsNavigation } from '../registry/settings-groups';
import { settingsSections } from '../registry/settings-data';
const sectionIds = settingsSections.map((section): string => section.id);
function groupKeys(sectionId: string): string[] {
  const groups = settingsGroups[sectionId] ?? [];
  return groups.flatMap((group): string[] => group.keys ?? []);
}
it('has non-empty groups for every section, ids stay aligned', (): void => {
  expect(Object.keys(settingsGroups).sort()).toEqual([...sectionIds].sort());
  for (const id of sectionIds) {
    expect(settingsGroups[id], id).toBeDefined();
    expect(preferenceFields[id], id).toBeDefined();
  }
  for (const id of sectionIds) {
    expect(settingsGroups[id]?.length, id).toBeGreaterThan(0);
  }
});
it('every group key resolves to that section preference fields', (): void => {
  for (const id of sectionIds) {
    const keys = (preferenceFields[id] ?? []).map((field): string => field.key);
    for (const key of groupKeys(id)) {
      expect(keys.includes(key), `${id} group key ${key}`).toBe(true);
    }
  }
});
it('navigates only known sections, each exactly once', (): void => {
  const listed = settingsNavigation.flatMap((group): string[] => group.ids);
  expect(listed.length).toBe(new Set(listed).size);
  for (const id of listed) {
    expect(sectionIds.includes(id), id).toBe(true);
  }
});
it('prefers distinct preference keys per section, all fields labelled', (): void => {
  for (const fields of Object.values(preferenceFields)) {
    const keys = fields.map((field): string => field.key);
    expect(keys.length).toBe(new Set(keys).size);
    for (const field of fields) {
      expect(field.label.length).toBeGreaterThan(0);
    }
  }
});
