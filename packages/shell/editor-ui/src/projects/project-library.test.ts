import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { EditorStore, ProjectFile } from '@house/editor-state';
import {
  editUndone,
  elementChanged,
  parseProject,
  preferencesChanged,
} from '@house/editor-state';
import { createRendererStore } from '../rendererStore';
import { currentProject, loadProject, openSavedProject } from './project-transfer';
import { activeProjectId, libraryProjects } from './project-library';
import { LibraryError, shownText } from './project-library-storage';
import { libraryKey, parseLibrary } from './project-library-storage';
import { MemoryStorage } from './storage-fixture';
import { exampleProjects, formerName, requestedHouse } from './example-projects';
import { checkpoints } from './recovery-storage';
import { unreadableData, unreadableRecovery } from './unreadable-recovery';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('creates, edits, switches and reopens complete houses without overwriting another project', (): void => {
  const { store, original, originalId, houseId } = createFixtureHouse();
  const edited = editFixtureRoom(store);
  openSavedProject(store, originalId);
  expect(currentProject(store)).toEqual(original);
  openSavedProject(store, houseId);
  expect(currentProject(store)).toEqual(edited);
  expect(libraryProjects()).toHaveLength(3);
  expect(currentProject(createRendererStore())).toEqual(edited);
  expect(activeProjectId()).toBe(houseId);
});
function createFixtureHouse(): {
  store: EditorStore;
  original: ProjectFile;
  originalId: string;
  houseId: string;
} {
  const store = createRendererStore();
  const original = currentProject(store);
  const originalId = activeProjectId();
  const house = exampleProjects[0];
  if (!house) throw new Error('Missing house fixture');
  loadProject(store, JSON.stringify({ ...house, name: 'Authored house' }));
  return { store, original, originalId, houseId: activeProjectId() };
}
function editFixtureRoom(store: EditorStore): ProjectFile {
  const room = currentProject(store).elements.find((e): boolean => e.kind === 'room');
  if (!room) throw new Error('Missing room');
  store.dispatch(elementChanged({ ...room, name: 'Edited bedroom' }));
  return currentProject(store);
}

it('migrates the old sample library into the ordinary project list and preserves raw legacy data', (): void => {
  const legacy = JSON.stringify(exampleProjects);
  localStorage.setItem('house-project-library-v1', legacy);
  createRendererStore();
  expect(libraryProjects()).toHaveLength(5);
  expect(
    libraryProjects().filter((p) => p.file.name === requestedHouse?.name),
  ).toHaveLength(1);
  expect(localStorage.getItem('house-project-library-v1')).toBe(legacy);
});
it('does not add its sample to an old list that has it under the former name', (): void => {
  const legacy = JSON.stringify([{ ...requestedHouse, name: formerName }]);
  localStorage.setItem('house-project-library-v1', legacy);
  createRendererStore();
  const names = libraryProjects().map((p) => p.file.name);
  expect(names).toContain(formerName);
  expect(names).not.toContain(requestedHouse?.name);
});
it('keeps recovery history scoped to the current project', (): void => {
  const store = createRendererStore();
  const id = activeProjectId();
  loadProject(store, JSON.stringify({ version: 1, name: 'Second house', elements: [] }));
  expect(checkpoints().map((text) => parseProject(text).name)).toEqual(['Second house']);
  openSavedProject(store, id);
  expect(currentProject(store).name).not.toBe('Second house');
});
it('preserves both projects in memory when local storage is disabled', (): void => {
  const store = createRendererStore();
  const id = activeProjectId();
  const disk = localStorage.getItem(libraryKey);
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, localRecovery: false }),
  );
  loadProject(store, JSON.stringify({ version: 1, name: 'Private house', elements: [] }));
  openSavedProject(store, id);
  expect(libraryProjects()).toHaveLength(3);
  expect(localStorage.getItem(libraryKey)).toBe(disk);
});
it('does not replace the active drawing when a project-library save fails', (): void => {
  const store = createRendererStore();
  const before = currentProject(store);
  const id = activeProjectId();
  vi.spyOn(localStorage, 'setItem').mockImplementation((): void => {
    throw new Error('quota');
  });
  expect((): void => {
    loadProject(store, JSON.stringify({ ...before, name: 'Unsaved' }));
  }).toThrow();
  expect(currentProject(store)).toEqual(before);
  expect(activeProjectId()).toBe(id);
});
it('preserves same-name projects as separate identities', (): void => {
  const store = createRendererStore();
  const before = currentProject(store);
  const id = activeProjectId();
  loadProject(store, JSON.stringify({ ...before, elements: [] }));
  expect(activeProjectId()).not.toBe(id);
  openSavedProject(store, id);
  expect(currentProject(store)).toEqual(before);
});
it('sets corrupt library bytes aside before a new project replaces them', (): void => {
  localStorage.setItem(libraryKey, '{unreadable');
  const store = createRendererStore();
  const before = currentProject(store);
  expect(unreadableData()).toBe('{unreadable');
  expect(localStorage.getItem(libraryKey)).toBe('{unreadable');
  loadProject(store, JSON.stringify({ ...before, name: 'New house' }));
  expect([unreadableData(), unreadableRecovery()]).toEqual([null, '{unreadable']);
  expect(parseLibrary(localStorage.getItem(libraryKey) ?? '').projects).toHaveLength(2);
});
it('refuses to replace corrupt library bytes that it cannot copy', (): void => {
  localStorage.setItem(libraryKey, '{unreadable');
  const store = createRendererStore();
  const before = currentProject(store);
  vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
    throw new Error('Full');
  });
  expect((): void => {
    loadProject(store, JSON.stringify({ ...before, name: 'New house' }));
  }).toThrow('no room');
  expect(currentProject(store)).toEqual(before);
  expect(localStorage.getItem(libraryKey)).toBe('{unreadable');
});
it('keeps autosave-off edits in memory until an explicit project switch', (): void => {
  const store = createRendererStore();
  const id = activeProjectId();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, autosave: false }),
  );
  const disk = localStorage.getItem(libraryKey);
  const edited = editFixtureRoom(store);
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, author: 'Updated author' }),
  );
  expect(localStorage.getItem(libraryKey)).toBe(disk);
  loadProject(store, JSON.stringify({ version: 1, name: 'Another house', elements: [] }));
  openSavedProject(createRendererStore(), id);
  expect(libraryProjects().find((p): boolean => p.id === id)?.file).toEqual(edited);
});
it('goes on with the open project as it is, with its steps to undo', (): void => {
  const store = createRendererStore();
  const before = currentProject(store);
  const full = vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
    throw new Error('Full');
  });
  const edited = editFixtureRoom(store);
  full.mockRestore();
  openSavedProject(store, activeProjectId());
  expect(currentProject(store)).toEqual(edited);
  store.dispatch(editUndone());
  expect(currentProject(store)).toEqual(before);
});
it('shows its own words to people, and never the report of a validator', (): void => {
  const report = new Error('[{ "code": "too_big", "maximum": 80 }]');
  expect(shownText(report, 'Could not create the project.')).toBe(
    'Could not create the project.',
  );
  expect(shownText(new LibraryError('Enter a project name.'), 'x')).toBe(
    'Enter a project name.',
  );
});
