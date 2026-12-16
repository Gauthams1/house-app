import { expect, it, vi } from 'vitest';
import { SnapshotRevision } from '../application-snapshot';
import { FileSnapshots } from './file-snapshot';

it('hashes unchanged text once per snapshots instance', async (): Promise<void> => {
  const hash = vi.fn((text: string): Promise<string> => Promise.resolve(`h:${text}`));
  const snapshots = new FileSnapshots(hash);
  const other = new FileSnapshots(hash);
  expect(await snapshots.digest('x')).toBe('h:x');
  await snapshots.digest('x');
  expect(hash).toHaveBeenCalledTimes(1);
  await other.digest('x');
  expect(hash).toHaveBeenCalledTimes(2);
});

it('advances the revision only when the fingerprint changes', (): void => {
  const one = new SnapshotRevision();
  const two = new SnapshotRevision();
  expect([one.advance('a'), one.advance('a'), one.advance('b')]).toEqual([1, 1, 2]);
  expect(two.advance('a')).toBe(1);
});
