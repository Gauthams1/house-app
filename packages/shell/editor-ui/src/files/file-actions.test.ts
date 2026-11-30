import { baselineDigest } from './file-baselines';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { MemoryStorage } from '../projects/storage-fixture';
import { activeProjectId, libraryProjects } from '../projects/project-library';
import { clearStorageError } from '../projects/recovery-storage';
import { fileSnapshot, fileDigest } from './file-snapshot';
import { readNativeFile, writeNativeFile } from './file-actions';
import { changeFileSession, fileSession } from './file-session';
import { runFileOperation, resolveFilePrompt } from './file-operations';
const info: ProjectFileInfo = {
  name: 'House.house',
  path: '/chosen/House.house',
  digest: 'a'.repeat(64),
};
function bridge(): ProjectFileBridge {
  return { choose: vi.fn(), save: vi.fn(), bind: vi.fn(), info: vi.fn() };
}
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  clearStorageError();
  changeFileSession({ busy: false, message: '', files: {}, prompt: null });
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
  await baselineDigest(activeProjectId(), fileSnapshot(store));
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
