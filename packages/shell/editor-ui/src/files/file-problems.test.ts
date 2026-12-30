import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged, roomAdded } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { changeAppSession } from '@house/editor-react';
import { notice } from '@house/settings';
import { createRendererStore } from '../rendererStore';
import { activeProjectId, projectsUnsaved } from '../projects/project-library';
import { currentProject } from '../projects/project-transfer';
import { MemoryStorage } from '../projects/storage-fixture';
import { earlierVersions, storageError } from '../projects/recovery-storage';
import { changeFileSession, fileSession } from './file-session';
import { fileSnapshot } from './file-snapshot';
import { resolveFilePrompt, runFileOperation } from './file-operations';
const info: ProjectFileInfo = {
  name: 'House.house',
  path: '/chosen/House.house',
  digest: 'a'.repeat(64),
};
/** A desktop app without autosave, where the open project has a file and one change since. */
function desktop(role: 'architect' | 'reviewer'): {
  store: EditorStore;
  files: ProjectFileBridge;
} {
  const store = createRendererStore();
  const files = {
    ...{ save: vi.fn().mockResolvedValue(info), choose: vi.fn() },
    ...{ bind: vi.fn(), info: vi.fn() },
  };
  store.dispatch(elementDeleted('F01'));
  const { preferences } = store.getState();
  store.dispatch(preferencesChanged({ ...preferences, autosave: false, role }));
  changeFileSession({ files: { [activeProjectId()]: info } });
  const done = (): Promise<void> => Promise.resolve();
  const sync = { syncWorkspace: done, syncProject: done };
  vi.stubGlobal('window', { houseDesktop: { files, ...sync } });
  return { store, files };
}
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  changeFileSession({ files: {}, prompt: null, problem: null, busy: false });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('does not call a save failed when the file to open cannot be read', async (): Promise<void> => {
  const { store, files } = desktop('architect');
  vi.mocked(files.choose).mockRejectedValue(new Error('Unexpected token'));
  await runFileOperation(store, 'open');
  await resolveFilePrompt(store, true);
  expect(files.save).toHaveBeenCalledOnce();
  expect(fileSession()).toMatchObject({
    message: "This file can't be read as a Home project.",
    problem: null,
  });
});
it('does not say that the file cannot be written when someone may only look', async (): Promise<void> => {
  const { store, files } = desktop('reviewer');
  await runFileOperation(store, 'save');
  expect(files.save).not.toHaveBeenCalled();
  expect(fileSession()).toMatchObject({
    message: 'Read-only project. Use Save as or Save a copy.',
    problem: null,
  });
});
const text = JSON.stringify({ version: 1, name: 'Other house', elements: [] });
it('says that this device is full, not that the file is damaged', async (): Promise<void> => {
  const { store, files } = desktop('architect');
  vi.mocked(files.choose).mockResolvedValue({ ...info, text, ticket: 'ticket' });
  await runFileOperation(store, 'import');
  const full = vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
    throw new DOMException('Setting the value exceeded the quota.');
  });
  await resolveFilePrompt(store, false);
  full.mockRestore();
  expect(fileSession().message).toBe('Storage on this device is full or unavailable.');
});
it('keeps as saved what went into the file, not what came after', async (): Promise<void> => {
  const { store, files } = desktop('architect');
  const written = fileSnapshot(store);
  vi.mocked(files.save).mockImplementation(() => {
    store.dispatch(roomAdded());
    return Promise.resolve(info);
  });
  await runFileOperation(store, 'save');
  expect(fileSession().message).toBe('Saved. Newer edits still need saving.');
  const saved = earlierVersions().filter(({ kind }) => kind === 'saved');
  expect(saved.map(({ text }) => text)).toEqual([written]);
});
it('keeps in Home what went into the file, also without autosave', async (): Promise<void> => {
  const { store } = desktop('architect');
  store.dispatch(roomAdded());
  const now = JSON.stringify(currentProject(store).elements);
  const isKept = (): boolean =>
    localStorage.getItem('house-project-library-v2')?.includes(now) ?? false;
  expect([isKept(), projectsUnsaved()]).toEqual([false, true]);
  await runFileOperation(store, 'save');
  expect([isKept(), projectsUnsaved()]).toEqual([true, false]);
});
it('counts a save as done when only this device cannot keep it', async (): Promise<void> => {
  const { store } = desktop('architect');
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('QuotaExceededError');
  });
  await runFileOperation(store, 'save');
  expect(fileSession()).toMatchObject({ message: 'Saved.', problem: null });
  expect(storageError()).not.toBe('');
});
it('does not call a file unreadable that is open but cannot be linked', async (): Promise<void> => {
  const { store, files } = desktop('architect');
  vi.mocked(files.choose).mockResolvedValue({ ...info, text, ticket: 'ticket' });
  vi.mocked(files.bind).mockRejectedValue(new Error('ENOSPC: no space left on device'));
  await runFileOperation(store, 'open');
  await resolveFilePrompt(store, false);
  expect(currentProject(store).name).toBe('Other house');
  expect(fileSession().message).toMatch(/^Other house opened, but .* Use Save as\.$/);
  expect(fileSession().files[activeProjectId()]).toBeUndefined();
});
it('says in the bar of Settings what the menu could not do there', async (): Promise<void> => {
  const { store, files } = desktop('architect');
  vi.mocked(files.save).mockRejectedValue(new Error('EACCES'));
  changeAppSession({ page: 'settings' });
  await runFileOperation(store, 'save');
  expect(notice.get()).toBe("Home can't write to the project file.");
  vi.mocked(files.save).mockResolvedValue(info);
  await runFileOperation(store, 'save');
  expect(notice.get()).toBe('Saved.');
  changeAppSession({ page: 'design' });
});
