import { expect, it } from 'vitest';
import {
  preferencesSchema,
  defaultPreferences,
  resetWorkspacePreferences,
} from './preferences';
import { parseProject } from './project-file';
import { newProject } from './new-project';
it('rejects invalid preferences including dimensions and unavailable finishes', (): void => {
  expect(
    preferencesSchema.safeParse({ ...defaultPreferences, defaultWidth: 0 }).success,
  ).toBe(false);
  expect(
    preferencesSchema.safeParse({ ...defaultPreferences, units: 'yards' }).success,
  ).toBe(false);
  expect(
    preferencesSchema.safeParse({ ...defaultPreferences, defaultFinish: 'missing' })
      .success,
  ).toBe(false);
  expect(
    preferencesSchema.safeParse({ ...defaultPreferences, updateFeed: 'http://insecure' })
      .success,
  ).toBe(false);
});
it('creates and round trips a project using defaults', (): void => {
  const p = {
    ...defaultPreferences,
    defaultWidth: 8,
    defaultDepth: 3,
    defaultFinish: 'MAT-004',
  };
  const file = parseProject(JSON.stringify(newProject('House B', p)));
  expect(file.elements[0]?.width).toBe(8);
  expect(file.elements[0]?.material).toBe('MAT-004');
});
it('rejects corrupt project versions and duplicate IDs', (): void => {
  const file = newProject('A', defaultPreferences);
  expect((): void => {
    parseProject(JSON.stringify({ ...file, version: 2 }));
  }).toThrow();
  expect((): void => {
    parseProject(
      JSON.stringify({ ...file, elements: [file.elements[0], file.elements[0]] }),
    );
  }).toThrow();
});

it('resets preferences without erasing project identity or offline review data', (): void => {
  const current = {
    ...defaultPreferences,
    projectName: 'House B',
    units: 'ft' as const,
    members: [{ name: 'Reviewer A', role: 'reviewer' as const }],
    reviews: [{ text: 'Review circulation', resolved: false }],
  };
  const reset = resetWorkspacePreferences(current);
  expect(reset.projectName).toBe('House B');
  expect(reset.members).toEqual(current.members);
  expect(reset.reviews).toEqual(current.reviews);
  expect(reset.units).toBe('m');
});
