import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { activeProjectId } from '../projects/project-library';
import { currentProject, loadProject } from '../projects/project-transfer';
import { checkpoints } from '../projects/recovery-storage';
import { MemoryStorage } from '../projects/storage-fixture';
import { readNativeFile } from './file-actions';
import { locateFile } from './file-location';
import { changeFileSession, fileSession } from './file-session';
import { fileDigest, fileSnapshot } from './file-snapshot';
const info: ProjectFileInfo = {
  name: 'House.house',
  path: '/chosen/House.house',
  digest: 'a'.repeat(64),
};
const other = JSON.stringify({ version: 1, name: 'Other house', elements: [] });
/** A desktop app whose project file holds this text. */
async function desktop(text: string): Promise<ProjectFileBridge> {
  const digest = await fileDigest(text);
  const done = (): Promise<void> => Promise.resolve();
  const projectId = activeProjectId();
  const files: ProjectFileBridge = {
    choose: () => Promise.resolve({ ...info, digest, text, projectId, ticket: 'ticket' }),
    bind: () => Promise.resolve({ ...info, digest }),
    info: () => Promise.resolve({ ...info, digest }),
    newer: () => Promise.resolve(text),
    save: vi.fn(),
  };
  vi.stubGlobal('window', {
    houseDesktop: { files, syncWorkspace: done, syncProject: done },
  });
  return files;
}
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  changeFileSession({ files: {}, prompt: null, problem: null, busy: false });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('keeps what a project had when its older file is opened over it', async (): Promise<void> => {
  const store = createRendererStore();
  const projectId = activeProjectId();
  const files = await desktop(fileSnapshot(store));
  store.dispatch(elementDeleted('F01'));
  const work = currentProject(store);
  loadProject(store, other);
  await readNativeFile(store, files, 'open');
  expect(activeProjectId()).toBe(projectId);
  expect(checkpoints().map((text): unknown => JSON.parse(text))).toContainEqual(work);
});
/** Home starts again after work that only reached the project's file. */
async function restart(work: string): Promise<EditorStore> {
  const store = createRendererStore();
  await desktop(work);
  expect(fileSnapshot(store)).not.toBe(work);
  await locateFile(store, activeProjectId());
  return store;
}
it('starts with the file when Home keeps nothing on this device', async (): Promise<void> => {
  const first = createRendererStore();
  const { preferences } = first.getState();
  first.dispatch(preferencesChanged({ ...preferences, localRecovery: false }));
  first.dispatch(elementDeleted('F01'));
  const work = fileSnapshot(first);
  expect(fileSnapshot(await restart(work))).toBe(work);
  // So autosave has nothing to write. It used to put the older state into the file.
  expect(fileSession().files[activeProjectId()]?.digest).toBe(await fileDigest(work));
});
it('starts with the file when this device is full', async (): Promise<void> => {
  const first = createRendererStore();
  const full = vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
    throw new Error('Full');
  });
  first.dispatch(elementDeleted('F01'));
  const work = fileSnapshot(first);
  expect(fileSnapshot(await restart(work))).toBe(work);
  full.mockRestore();
});
