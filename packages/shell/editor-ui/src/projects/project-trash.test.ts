import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRendererStore } from '../rendererStore';
import { activeProjectId, libraryProjects, setProjectTrashed } from './project-library';
import {
  changeProjectTrash,
  currentProject,
  loadProject,
  openSavedProject,
} from './project-transfer';
import { libraryKey, parseLibrary } from './project-library-storage';
import { saveProjectOnDevice } from './useProjectFiles';
import { MemoryStorage } from './storage-fixture';
import { preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
function authored(): { store: EditorStore; id: string; original: string } {
  const store = createRendererStore();
  const original = activeProjectId();
  loadProject(
    store,
    JSON.stringify({ version: 1, name: 'Trash acceptance', elements: [] }),
  );
  return { store, id: activeProjectId(), original };
}
it('retains the complete record and requires explicit open after restore', (): void => {
  const { store, id, original } = authored();
  const record = libraryProjects().find((p): boolean => p.id === id);
  setProjectTrashed(id, true, currentProject(store), true);
  expect(activeProjectId()).toBe('');
  expect(() => {
    openSavedProject(store, id);
  }).toThrow('no longer exists');
  setProjectTrashed(id, false, currentProject(store), true);
  expect(libraryProjects().find((p): boolean => p.id === id)).toEqual(record);
  expect(activeProjectId()).toBe('');
  openSavedProject(store, original);
  expect(activeProjectId()).toBe(original);
});
it('supports an empty library view and retains every project across restart', (): void => {
  const store = createRendererStore();
  for (const p of [...libraryProjects()])
    setProjectTrashed(p.id, true, currentProject(store), true);
  createRendererStore();
  expect(activeProjectId()).toBe('');
  expect(libraryProjects().every((p): boolean => !!p.deletedAt)).toBe(true);
  expect(libraryProjects().length).toBeGreaterThan(0);
});
it('does not close another project when a non-active project is trashed', (): void => {
  const { store, id, original } = authored();
  openSavedProject(store, original);
  setProjectTrashed(id, true, currentProject(store), true);
  expect(activeProjectId()).toBe(original);
  expect(currentProject(store).name).not.toBe('Trash acceptance');
});
it('does not change the in-memory record when storage rejects a deletion', (): void => {
  const { store, id } = authored();
  const before = libraryProjects();
  vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
    throw new Error('Full');
  });
  expect(() => {
    setProjectTrashed(id, true, currentProject(store), true);
  }).toThrow('is full');
  expect(libraryProjects()).toBe(before);
  expect(activeProjectId()).toBe(id);
});
it('rejects invalid trash timestamps and an active project pointing into Trash', (): void => {
  const { store, id } = authored();
  const raw = JSON.parse(localStorage.getItem(libraryKey) ?? '{}') as {
    projects: { deletedAt?: number }[];
  };
  if (!raw.projects[0]) throw new Error('Missing project');
  raw.projects[0].deletedAt = -1;
  expect(() => parseLibrary(JSON.stringify(raw))).toThrow('timestamp');
  setProjectTrashed(id, true, currentProject(store), true);
  const saved = parseLibrary(localStorage.getItem(libraryKey) ?? '');
  expect(() => parseLibrary(JSON.stringify({ ...saved, activeId: id }))).toThrow(
    'Active project',
  );
});
it('saves nothing while no project is open, and says so', (): void => {
  const { store, id } = authored();
  changeProjectTrash(store, id, true);
  const copy = localStorage.getItem('house-project');
  expect(saveProjectOnDevice(store)).toBe('Open a project first.');
  expect(localStorage.getItem('house-project')).toBe(copy);
});
it('does not say that it saved a project when it keeps none on this device', (): void => {
  const { store } = authored();
  const { preferences } = store.getState();
  store.dispatch(preferencesChanged({ ...preferences, localRecovery: false }));
  // The Save key asks for this in a browser, whatever the button in the bar offers.
  expect(saveProjectOnDevice(store)).toMatch(/^Home doesn't keep projects/);
  expect(localStorage.getItem('house-project')).toBeNull();
});
it('starts with no project when the open one was moved to Trash', (): void => {
  const { store, id } = authored();
  changeProjectTrash(store, id, true);
  const closed = currentProject(store);
  expect(currentProject(createRendererStore())).toEqual(closed);
});
