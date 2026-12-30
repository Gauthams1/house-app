import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRendererStore } from '../rendererStore';
import { storedVersions } from '../settings-adapters/stored-versions';
import { libraryKey } from './project-library-storage';
import { loadProject } from './project-transfer';
import { checkpoints, earlierVersions } from './recovery-storage';
import { MemoryStorage } from './storage-fixture';
import { unreadableData, unreadableRecovery } from './unreadable-recovery';
const newHouse = JSON.stringify({ version: 1, name: 'New house', elements: [] });
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('keeps and offers an unreadable list from before projects had ids', (): void => {
  localStorage.setItem('house-project-library-v1', '[{"name":7}]');
  const store = createRendererStore();
  expect(unreadableData()).toBe('[{"name":7}]');
  loadProject(store, newHouse);
  expect([unreadableData(), unreadableRecovery()]).toEqual([null, '[{"name":7}]']);
});
it('adds a second unreadable text to the first one', (): void => {
  for (const text of ['{first', '{second']) {
    localStorage.setItem(libraryKey, text);
    loadProject(createRendererStore(), newHouse);
  }
  expect(unreadableRecovery()).toBe('{first\n\n{second');
});
it('offers the list and the last project when neither can be read', (): void => {
  localStorage.setItem(libraryKey, '{list');
  localStorage.setItem('house-project', '{project');
  const store = createRendererStore();
  expect(unreadableData()).toBe('{list\n\n{project');
  loadProject(store, newHouse);
  expect(unreadableRecovery()).toBe('{list\n\n{project');
});
it('goes on without versions when the storage no longer answers', (): void => {
  createRendererStore();
  vi.spyOn(localStorage, 'getItem').mockImplementation((): never => {
    throw new Error('Denied');
  });
  // The History menu and Settings read these while they are drawn.
  expect([earlierVersions(), checkpoints(), unreadableRecovery()]).toEqual([
    [],
    [],
    null,
  ]);
  expect(storedVersions()).toEqual({ versions: 0, projects: 0 });
});
