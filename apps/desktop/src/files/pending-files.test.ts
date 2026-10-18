import { afterEach, expect, it } from 'vitest';
import {
  queueOpenedFile,
  hasOpenedFile,
  takeOpenedFile,
  clearOpenedFiles,
} from './pending-files';
afterEach(clearOpenedFiles);
it('queues Finder-opened files, rejects relative paths and clears canceled requests', (): void => {
  expect(() => {
    queueOpenedFile('../unsafe.house');
  }).toThrow();
  queueOpenedFile('/chosen/Villa.house');
  expect(hasOpenedFile()).toBe(true);
  expect(takeOpenedFile()).toBe('/chosen/Villa.house');
  expect(hasOpenedFile()).toBe(false);
  queueOpenedFile('/chosen/Other.house');
  clearOpenedFiles();
  expect(takeOpenedFile()).toBeUndefined();
});
