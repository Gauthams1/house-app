import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryStorage } from './storage-fixture';
import {
  recoveredProject,
  writeRecovery,
  clearStorageError,
  storageError,
} from './recovery-storage';
import {
  preserveUnreadableRecovery,
  unreadableRecovery,
  resetRecoveryBlock,
} from './unreadable-recovery';
import { defaultBuilding } from '@house/project-model';
let storage: Storage;
const project = {
  version: 1 as const,
  name: 'House',
  elements: [],
  building: defaultBuilding(),
};
beforeEach((): void => {
  storage = new MemoryStorage();
  vi.stubGlobal('localStorage', storage);
  storage.setItem('house-project', '{broken');
});
afterEach((): void => {
  resetRecoveryBlock();
  clearStorageError();
  vi.unstubAllGlobals();
});
it('retains invalid raw recovery across automatic saves', (): void => {
  expect(recoveredProject()).toBeUndefined();
  clearStorageError();
  writeRecovery(project, 5);
  expect(storage.getItem('house-project')).toBe('{broken');
  expect(storageError()).toContain('preserved');
  expect(unreadableRecovery()).toBe('{broken');
});
it('keeps unreadable contents separately when a valid project replaces recovery', (): void => {
  recoveredProject();
  expect(preserveUnreadableRecovery()).toBe(true);
  writeRecovery(project, 5);
  expect(unreadableRecovery()).toBe('{broken');
  expect(recoveredProject()?.building?.levels[0]?.id).toBe('G');
});
