import { expect, it } from 'vitest';
import { parseVersions, versionName, withVersion } from './versions';
import type { Version } from './versions';
const minutes = 60_000;
const at = (hour: number, minute: number): number =>
  new Date(2026, 11, 30, hour, minute).getTime();
const version = (text: string, time: number, kind: Version['kind']): Version => ({
  at: time,
  kind,
  text,
});
it('keeps an autosaved version at most every five minutes', () => {
  const opened = [version('a', 0, 'opened')];
  expect(withVersion(opened, version('b', 4 * minutes, 'autosaved'), 5)).toBe(opened);
  const later = withVersion(opened, version('c', 5 * minutes, 'autosaved'), 5);
  expect(later.map((v) => v.text)).toEqual(['c', 'a']);
});
it('keeps one version for each Save, and only as many as asked for', () => {
  const list = ['b', 'c', 'd'].reduce(
    (all, text, i) => withVersion(all, version(text, i, 'saved'), 3),
    [version('a', 0, 'opened')],
  );
  expect(list.map((v) => v.text)).toEqual(['d', 'c', 'b']);
  const again = withVersion(list, version('d', 9, 'saved'), 3);
  expect(again.map((v) => [v.text, v.at])).toEqual([
    ['d', 9],
    ['c', 1],
    ['b', 0],
  ]);
});
it('makes no version of a state that is already the newest', () => {
  const list = [version('a', 1, 'saved')];
  expect(withVersion(list, version('a', 9 * minutes, 'autosaved'), 5)).toBe(list);
  expect(withVersion(list, version('a', 9 * minutes, 'opened'), 5)).toBe(list);
});
it('reads old and damaged lists without losing what can be read', () => {
  const stored = ['old', { at: 7, kind: 'saved', text: 'new' }, { at: 'x' }, null, 4];
  expect(parseVersions(JSON.stringify(stored))).toEqual([
    { at: 0, kind: 'autosaved', text: 'old' },
    { at: 7, kind: 'saved', text: 'new' },
  ]);
  expect([parseVersions('{broken'), parseVersions('{}'), parseVersions(null)]).toEqual([
    [],
    [],
    [],
  ]);
});
it('names a version by its time, with the day when that is not today', () => {
  const now = at(18, 0);
  expect(versionName(version('', at(15, 28), 'saved'), now)).toBe('Saved at 15:28');
  expect(versionName(version('', at(9, 5) - 86_400_000, 'opened'), now)).toBe(
    'Opened on 29 December at 09:05',
  );
  expect(versionName(version('', 0, 'autosaved'), now)).toBe('Earlier version');
});
it('goes on when the clock was ahead and is set right', () => {
  const ahead = version('ahead', 60 * minutes, 'autosaved');
  const now = version('now', 0, 'autosaved');
  expect(withVersion([ahead], now, 5)).toEqual([now, ahead]);
});
