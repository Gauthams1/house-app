import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRendererStore } from '../rendererStore';
import { loadProject } from './project-transfer';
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
