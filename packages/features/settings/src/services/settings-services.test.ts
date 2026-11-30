import { expect, it } from 'vitest';
import { activeProjectName } from './SettingsServices';
import type { SettingsServices } from './SettingsServices';

function services(projectId: string): SettingsServices {
  return {
    action: () => null,
    preview: () => null,
    storageError: () => '',
    checkpoints: () => [],
    clearRecovery: () => undefined,
    download: () => undefined,
    // Like the app adapter: a brand-new array of brand-new objects on every call.
    projects: () => [
      { id: 'a', name: 'Courtyard House' },
      { id: 'b', name: 'Lake Cabin' },
    ],
    subscribeProjects: () => () => undefined,
    projectId: () => projectId,
  };
}

it('resolves the active project name from a fresh project list', () => {
  expect(activeProjectName(services('b'))).toBe('Lake Cabin');
});

it('returns an identical snapshot on repeated reads so React cannot loop', () => {
  const source = services('a');
  expect(Object.is(activeProjectName(source), activeProjectName(source))).toBe(true);
  expect(source.projects()).not.toBe(source.projects());
});

it('returns undefined when no project is open', () => {
  expect(activeProjectName(services(''))).toBeUndefined();
});
