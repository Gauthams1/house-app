import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged } from '@house/editor-state';
import { MemoryStorage } from './storage-fixture';
import { createRendererStore } from '../rendererStore';
import { clearStorageError } from './recovery-storage';
import { currentProject } from './project-transfer';
import { openNativeProject, saveNativeProject } from './native-project-files';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  clearStorageError();
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('keeps the model when opening is canceled or corrupt', async (): Promise<void> => {
  const store = createRendererStore();
  const before = currentProject(store);
  expect(
    await openNativeProject(store, { openProject: () => Promise.resolve(null) }),
  ).toBe('Open canceled');
  await expect(
    openNativeProject(store, { openProject: () => Promise.resolve('{bad') }),
  ).rejects.toThrow();
  expect(currentProject(store)).toEqual(before);
});
it('loads native files even when recovery is disabled', async (): Promise<void> => {
  const store = createRendererStore();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, localRecovery: false }),
  );
  const content = JSON.stringify({ version: 1, name: 'Opened', elements: [] });
  await openNativeProject(store, { openProject: () => Promise.resolve(content) });
  expect(currentProject(store)).toEqual(JSON.parse(content));
});
it('does not discard edits made while the native picker is open', async (): Promise<void> => {
  const store = createRendererStore();
  const content = JSON.stringify(currentProject(store));
  const openProject = (): Promise<string> => {
    store.dispatch(elementDeleted('F01'));
    return Promise.resolve(content);
  };
  await expect(openNativeProject(store, { openProject })).rejects.toThrow(
    'model changed',
  );
  expect(currentProject(store).elements).toHaveLength(8);
});
it('saves a snapshot and reports edits made during the save dialog', async (): Promise<void> => {
  const store = createRendererStore();
  const before = JSON.stringify(currentProject(store));
  const saveProject = vi.fn((): Promise<string> => {
    store.dispatch(elementDeleted('F01'));
    return Promise.resolve('House.json');
  });
  expect(await saveNativeProject(store, { saveProject })).toContain('Newer edits');
  expect(saveProject).toHaveBeenCalledWith(before);
});
it('reports save cancellation without changing the model', async (): Promise<void> => {
  const store = createRendererStore();
  expect(
    await saveNativeProject(store, { saveProject: () => Promise.resolve(null) }),
  ).toBe('Save canceled');
  expect(currentProject(store).elements).toHaveLength(9);
});
