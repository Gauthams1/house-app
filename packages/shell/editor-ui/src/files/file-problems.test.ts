import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { activeProjectId } from '../projects/project-library';
import { MemoryStorage } from '../projects/storage-fixture';
import { changeFileSession, fileSession } from './file-session';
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
  vi.stubGlobal('window', { houseDesktop: { files } });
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
