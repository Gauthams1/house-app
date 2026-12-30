import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { parseProject, roomAdded } from '@house/editor-state';
import { createRendererStore } from '../rendererStore';
import { libraryProjects } from './project-library';
import { libraryKey, parseLibrary } from './project-library-storage';
import { currentProject, loadProject } from './project-transfer';
import { storageError } from './recovery-storage';
import { MemoryStorage } from './storage-fixture';
const project = (name: string): string =>
  JSON.stringify({ version: 1, name, elements: [] });
const stored = (key: string): string => localStorage.getItem(key) ?? '';
const names = (): string[] => libraryProjects().map(({ file }) => file.name);
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('goes on with the last project when the list of projects cannot be read', (): void => {
  localStorage.setItem('house-project', project('My house'));
  localStorage.setItem(libraryKey, '{unreadable');
  const store = createRendererStore();
  expect(currentProject(store).name).toBe('My house');
  expect(parseProject(stored('house-project')).name).toBe('My house');
  loadProject(store, project('Next house'));
  expect(names()).toEqual(['My house', 'Next house']);
  expect(parseLibrary(stored(libraryKey)).projects).toHaveLength(2);
});
it('opens the open project when the list cannot be written at the start', (): void => {
  loadProject(createRendererStore(), project('My house'));
  // The same list, written another way, so that Home writes it again at the start.
  localStorage.setItem(
    libraryKey,
    JSON.stringify(JSON.parse(stored(libraryKey)), null, 1),
  );
  const write = localStorage.setItem.bind(localStorage);
  let full = true;
  localStorage.setItem = (key, value): void => {
    if (full && key === libraryKey) throw new Error('Full');
    write(key, value);
  };
  const store = createRendererStore();
  expect(currentProject(store)).toEqual(JSON.parse(project('My house')));
  full = false;
  loadProject(store, project('Next house'));
  expect(libraryProjects().map(({ file }) => file)).toContainEqual(
    JSON.parse(project('My house')),
  );
});
it('keeps the project when there is no room for the settings', (): void => {
  const store = createRendererStore();
  const write = localStorage.setItem.bind(localStorage);
  localStorage.setItem = (key, value): void => {
    if (key === 'house-preferences') throw new Error('Full');
    write(key, value);
  };
  store.dispatch(roomAdded());
  expect(storageError()).toContain('settings may be lost');
  expect(currentProject(createRendererStore())).toEqual(currentProject(store));
});
it('says why nothing is saved while the list cannot be read', (): void => {
  localStorage.setItem(libraryKey, '{unreadable');
  createRendererStore();
  expect(storageError()).toMatch(/^Saved data can’t be read/);
});
