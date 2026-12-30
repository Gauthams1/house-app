import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { elementDeleted } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { createRendererStore } from '../rendererStore';
import { activeProjectId } from '../projects/project-library';
import { currentProject, loadProject } from '../projects/project-transfer';
import { checkpoints } from '../projects/recovery-storage';
import { MemoryStorage } from '../projects/storage-fixture';
import { readNativeFile } from './file-actions';
import { changeFileSession } from './file-session';
import { fileSnapshot } from './file-snapshot';
const info: ProjectFileInfo = {
  name: 'House.house',
  path: '/chosen/House.house',
  digest: 'a'.repeat(64),
};
const other = JSON.stringify({ version: 1, name: 'Other house', elements: [] });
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
  const choice = { ...info, projectId, text: fileSnapshot(store), ticket: 'ticket' };
  store.dispatch(elementDeleted('F01'));
  const work = currentProject(store);
  loadProject(store, other);
  const files: ProjectFileBridge = {
    choose: () => Promise.resolve(choice),
    bind: () => Promise.resolve(info),
    info: vi.fn(),
    save: vi.fn(),
  };
  await readNativeFile(store, files, 'open');
  expect(activeProjectId()).toBe(projectId);
  expect(checkpoints().map((text): unknown => JSON.parse(text))).toContainEqual(work);
});
