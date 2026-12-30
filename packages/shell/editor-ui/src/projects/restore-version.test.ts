import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { roomAdded } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { createRendererStore } from '../rendererStore';
import { currentProject } from './project-transfer';
import { earlierVersions } from './recovery-storage';
import { restoreVersion } from './restore-version';
import { MemoryStorage } from './storage-fixture';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
function restoreNewest(store: EditorStore): boolean {
  const [newest] = earlierVersions();
  if (!newest) throw new Error('Missing version');
  return restoreVersion(store, newest).restored;
}
it('keeps what a restored version replaces, also after Home is closed', (): void => {
  const store = createRendererStore();
  store.dispatch(roomAdded());
  const work = currentProject(store);
  expect(restoreNewest(store)).toBe(true);
  // Undo does not reach over a restart, so what was replaced has to be a version.
  const again = createRendererStore();
  expect(currentProject(again)).not.toEqual(work);
  restoreNewest(again);
  expect(currentProject(again)).toEqual(work);
});
