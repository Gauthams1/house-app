import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { activeProjectId } from '../projects/project-library';
import { clearStorageError } from '../projects/recovery-storage';
import { MemoryStorage } from '../projects/storage-fixture';
import { prepareToClose, resolveFilePrompt } from './file-operations';
import { changeFileSession, fileSession } from './file-session';
import { fileDigest, fileSnapshot } from './file-snapshot';
const path = '/chosen/House.house';
const answer = vi.fn(() => Promise.resolve());
const save = vi.fn<ProjectFileBridge['save']>();
async function written(text: string): Promise<ProjectFileInfo> {
  return { name: 'House.house', path, digest: await fileDigest(text) };
}
/** A desktop app with an open project that has a file, or none. */
async function desktop({ file = true, autosave = true } = {}): Promise<EditorStore> {
  vi.stubGlobal('window', {});
  const store = createRendererStore();
  store.dispatch(preferencesChanged({ ...store.getState().preferences, autosave }));
  if (file)
    changeFileSession({
      files: { [activeProjectId()]: await written(fileSnapshot(store)) },
    });
  const done = (): Promise<void> => Promise.resolve();
  const files = { save, answerClosing: answer };
  vi.stubGlobal('window', {
    houseDesktop: { files, syncWorkspace: done, syncProject: done },
  });
  return store;
}
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  vi.clearAllMocks();
  save.mockImplementation(({ text }) => written(text));
  clearStorageError();
  changeFileSession({
    ...{ busy: false, message: '', failed: false, files: {} },
    ...{ prompt: null, problem: null, dirty: false },
  });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('closes at once when everything is where it belongs', async () => {
  await prepareToClose(await desktop({ file: false }));
  await prepareToClose(await desktop({ autosave: false }));
  expect(answer.mock.calls).toEqual([['close'], ['close']]);
  expect(save).not.toHaveBeenCalled();
});
it('writes the last change into the file and closes without a question', async () => {
  const store = await desktop();
  store.dispatch(elementDeleted('F01'));
  await prepareToClose(store);
  expect(save.mock.calls[0]?.[0]).toMatchObject({
    mode: 'autosave',
    text: fileSnapshot(store),
  });
  expect(answer).toHaveBeenCalledExactlyOnceWith('close');
  expect(fileSession().prompt).toBeNull();
});
it('asks when a change is only in memory, and saves it before it closes', async () => {
  const store = await desktop({ autosave: false });
  store.dispatch(elementDeleted('F01'));
  await prepareToClose(store);
  expect(answer).toHaveBeenLastCalledWith('ask');
  expect(fileSession().prompt?.action).toBe('close');
  await resolveFilePrompt(store, true);
  expect(save.mock.lastCall?.[0]).toMatchObject({ mode: 'save' });
  expect(answer).toHaveBeenLastCalledWith('close');
  expect(fileSession().prompt).toBeNull();
});
it('closes without saving when someone wants that', async () => {
  const store = await desktop({ autosave: false });
  store.dispatch(elementDeleted('F01'));
  await prepareToClose(store);
  await resolveFilePrompt(store, false);
  expect(save).not.toHaveBeenCalled();
  expect(answer).toHaveBeenLastCalledWith('close');
});
it('asks and says why when the file is not as Home left it', async () => {
  const store = await desktop();
  store.dispatch(elementDeleted('F01'));
  save.mockRejectedValue(new Error('House.house was changed outside Home.'));
  await prepareToClose(store);
  expect(answer).toHaveBeenCalledExactlyOnceWith('ask');
  expect(fileSession().message).toBe('House.house was changed outside Home.');
  await resolveFilePrompt(store, true);
  expect(answer).toHaveBeenCalledOnce();
  expect(fileSession().prompt?.action).toBe('close');
});
it('tries a file once more that could not be written before', async () => {
  const store = await desktop();
  store.dispatch(elementDeleted('F01'));
  changeFileSession({ problem: { projectId: activeProjectId(), kind: 'write' } });
  await prepareToClose(store);
  expect(answer).toHaveBeenCalledExactlyOnceWith('close');
  expect(fileSession().problem).toBeNull();
});
