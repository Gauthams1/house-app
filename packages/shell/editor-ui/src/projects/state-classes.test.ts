import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ProjectFile } from '@house/editor-state';
import { MemoryStorage } from './storage-fixture';
import { ProjectLibraryService } from './project-library';
import { RecoveryStorage } from './recovery-storage';
import { UnreadableRecovery } from './unreadable-recovery';

const file = (name: string): ProjectFile => ({ version: 1, name, elements: [] });
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
});
afterEach((): void => {
  vi.unstubAllGlobals();
});

it('keeps two project libraries independent', (): void => {
  const a = new ProjectLibraryService();
  const b = new ProjectLibraryService();
  const listener = vi.fn();
  b.subscribe(listener);
  a.initialize(file('A'), false);
  const before = a.projects().length;
  a.create(file('Second'), file('A'), false);
  expect(a.projects()).toHaveLength(before + 1);
  expect([b.projects().length, b.activeId()]).toEqual([0, '']);
  expect(listener).not.toHaveBeenCalled();
});

it('stamps updates from the injected clock', (): void => {
  const library = new ProjectLibraryService((): number => 111);
  library.initialize(file('A'), false);
  library.rename(library.activeId(), 'Renamed', file('A'), false);
  const active = library.projects().find((p) => p.id === library.activeId());
  expect([active?.file.name, active?.updatedAt]).toEqual(['Renamed', 111]);
});

it('notifies library subscribers only when the library changes', (): void => {
  const library = new ProjectLibraryService();
  library.initialize(file('A'), false);
  const listener = vi.fn();
  library.subscribe(listener);
  const before = library.projects();
  library.save(file('A'), false);
  expect(library.projects()).toBe(before);
  expect(listener).not.toHaveBeenCalled();
  library.save(file('B'), false);
  expect(listener).toHaveBeenCalledTimes(1);
});

function makeRecovery(storage: Storage): [UnreadableRecovery, RecoveryStorage] {
  const tracker = new UnreadableRecovery((): Storage => storage);
  return [
    tracker,
    new RecoveryStorage(
      (): Storage => storage,
      (): string => '',
      tracker,
    ),
  ];
}

it('keeps recovery blocking and storage errors per instance', (): void => {
  const storage = new MemoryStorage();
  storage.setItem('house-project', '{broken');
  const [blocked, first] = makeRecovery(storage);
  const [open, second] = makeRecovery(storage);
  expect(first.recovered()).toBeUndefined();
  expect([blocked.isBlocked(), open.isBlocked()]).toEqual([true, false]);
  expect([first.lastError().includes('can’t be read'), second.lastError()]).toEqual([
    true,
    '',
  ]);
});

it('preserves unreadable text before the block is released', (): void => {
  const storage = new MemoryStorage();
  storage.setItem('house-project', '{broken');
  const [tracker, recovery] = makeRecovery(storage);
  recovery.recovered();
  expect(tracker.preserve()).toBe(true);
  expect(storage.getItem('house-unreadable-recovery')).toBe('{broken');
  expect(tracker.isBlocked()).toBe(false);
});
