import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { CHANGED_OUTSIDE } from '@house/desktop-bridge';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { MemoryStorage } from '../projects/storage-fixture';
import { activeProjectId, libraryProjects } from '../projects/project-library';
import { loadProject } from '../projects/project-transfer';
import { clearStorageError } from '../projects/recovery-storage';
import { fileSnapshot, fileDigest } from './file-snapshot';
import { readNativeFile, writeNativeFile } from './file-actions';
import { changeFileSession, fileSession } from './file-session';
import { autosaveFile, runFileOperation, resolveFilePrompt } from './file-operations';
const info: ProjectFileInfo = {
  name: 'House.house',
  path: '/chosen/House.house',
  digest: 'a'.repeat(64),
};
function bridge(): ProjectFileBridge {
  return { choose: vi.fn(), save: vi.fn(), bind: vi.fn(), info: vi.fn() };
}
function setAutosave(store: EditorStore, autosave: boolean): void {
  store.dispatch(preferencesChanged({ ...store.getState().preferences, autosave }));
}
/** A desktop app where the open project has a file, and one change since. */
function changedFile(): { store: EditorStore; files: ProjectFileBridge } {
  const store = createRendererStore(),
    files = bridge();
  changeFileSession({ files: { [activeProjectId()]: info } });
  store.dispatch(elementDeleted('F01'));
  vi.stubGlobal('window', { houseDesktop: { files } });
  return { store, files };
}
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  clearStorageError();
  changeFileSession({
    ...{ busy: false, message: '', failed: false, files: {} },
    ...{ prompt: null, problem: null, dirty: false },
  });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('keeps dirty state when edits happen during save and cancels without losing destination', async (): Promise<void> => {
  const store = createRendererStore(),
    files = bridge();
  vi.mocked(files.save).mockImplementation(() => {
    store.dispatch(elementDeleted('F01'));
    return Promise.resolve(info);
  });
  expect(await writeNativeFile(store, files, 'save')).toBe(false);
  expect(fileSession().message).toContain('Newer edits');
  vi.mocked(files.save).mockResolvedValue(null);
  expect(await writeNativeFile(store, files, 'saveAs')).toBe(false);
  expect(fileSession().files[activeProjectId()]).toEqual(info);
});
it('does not load files chosen against a project that changed during the picker', async (): Promise<void> => {
  const store = createRendererStore(),
    files = bridge();
  vi.mocked(files.choose).mockImplementation(() => {
    const text = fileSnapshot(store);
    store.dispatch(elementDeleted('F01'));
    return Promise.resolve({ ...info, text, ticket: 'ticket' });
  });
  await expect(readNativeFile(store, files, 'open')).rejects.toThrow('Project changed');
  expect(store.getState().workspace.elements).toHaveLength(8);
  expect(files.bind).not.toHaveBeenCalled();
});
it('blocks open after canceled Save and after newer edits; export never changes binding', async (): Promise<void> => {
  const store = createRendererStore(),
    files = bridge();
  setAutosave(store, false);
  store.dispatch(elementDeleted('F01'));
  vi.stubGlobal('window', { houseDesktop: { files } });
  await runFileOperation(store, 'open');
  expect(fileSession().prompt?.action).toBe('open');
  vi.mocked(files.save).mockResolvedValue(null);
  await resolveFilePrompt(store, true);
  expect({
    calls: vi.mocked(files.choose).mock.calls.length,
    prompt: fileSession().prompt?.action,
  }).toEqual({ calls: 0, prompt: 'open' });
});
it('export never changes the current file binding', async (): Promise<void> => {
  const store = createRendererStore(),
    files = bridge();
  vi.mocked(files.save).mockResolvedValue(info);
  await writeNativeFile(store, files, 'export');
  expect(fileSession().files[activeProjectId()]).toBeUndefined();
});
it('reopens linked files without duplicating the local project', async (): Promise<void> => {
  const store = createRendererStore(),
    files = bridge();
  const id = activeProjectId(),
    count = libraryProjects().length,
    text = fileSnapshot(store);
  vi.mocked(files.choose).mockResolvedValue({
    ...info,
    text,
    ticket: 'ticket',
    projectId: id,
  });
  vi.mocked(files.bind).mockResolvedValue(info);
  await readNativeFile(store, files, 'open');
  expect(activeProjectId()).toBe(id);
  expect(libraryProjects()).toHaveLength(count);
  expect(await fileDigest(fileSnapshot(store))).toMatch(/^[a-f0-9]{64}$/);
});
it('opens at once when this device or the file has the last change', async (): Promise<void> => {
  const { store, files } = changedFile();
  vi.mocked(files.choose).mockResolvedValue(null);
  vi.mocked(files.save).mockResolvedValue(info);
  await runFileOperation(store, 'open');
  expect(vi.mocked(files.save).mock.calls[0]?.[0].mode).toBe('autosave');
  changeFileSession({ files: {} });
  await runFileOperation(store, 'open');
  expect(files.choose).toHaveBeenCalledTimes(2);
  expect(fileSession().prompt).toBeNull();
});
it('asks before opening when the last change could not be written', async (): Promise<void> => {
  const { store, files } = changedFile();
  vi.mocked(files.save).mockRejectedValue(
    new Error('House.house was changed outside Home.'),
  );
  await runFileOperation(store, 'open');
  expect(fileSession().problem).toEqual({
    projectId: activeProjectId(),
    kind: 'changed',
  });
  expect(fileSession().prompt?.action).toBe('open');
});
it('keeps a failed save in sight until one works', async (): Promise<void> => {
  const { store, files } = changedFile();
  vi.mocked(files.save).mockRejectedValue(new Error('EACCES'));
  await autosaveFile(store);
  expect(fileSession().problem?.kind).toBe('write');
  await runFileOperation(store, 'save');
  expect(fileSession()).toMatchObject({ failed: true, problem: { kind: 'write' } });
  vi.mocked(files.save).mockResolvedValue(info);
  await runFileOperation(store, 'save');
  expect(fileSession()).toMatchObject({
    failed: false,
    problem: null,
    message: 'Saved.',
  });
});
it('takes a file away from the project that another one was saved over', async (): Promise<void> => {
  const { store, files } = changedFile();
  const before = activeProjectId();
  vi.stubGlobal('window', {});
  loadProject(store, JSON.stringify({ version: 1, name: 'Other house', elements: [] }));
  vi.mocked(files.save).mockResolvedValue(info);
  await writeNativeFile(store, files, 'saveAs');
  expect(fileSession().files).toEqual({ [before]: null, [activeProjectId()]: info });
});
it('replaces a file that was changed outside only after saying so', async (): Promise<void> => {
  const { store, files } = changedFile();
  vi.mocked(files.save).mockRejectedValue(new Error(`House.house ${CHANGED_OUTSIDE}`));
  await runFileOperation(store, 'save');
  await runFileOperation(store, 'open');
  await resolveFilePrompt(store, true);
  expect(fileSession().message).toBe('House.house was changed outside Home.');
  changeFileSession({ prompt: null });
  await runFileOperation(store, 'save');
  const requests = vi.mocked(files.save).mock.calls.map(([request]) => request.replace);
  expect(requests).toEqual([undefined, undefined, true]);
});
