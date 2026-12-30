import { afterEach, expect, it, vi } from 'vitest';
import { Notice } from './notice';
import { activeProjectName } from './SettingsServices';
import type { SettingsServices } from './SettingsServices';
type Projects = Pick<SettingsServices, 'projects' | 'projectId'>;
const services = (projectId: string): Projects => ({
  // Like the app adapter: a brand-new array of brand-new objects on every call.
  projects: () => [
    { id: 'a', name: 'Courtyard House', savedAt: 1 },
    { id: 'b', name: 'Lake Cabin', savedAt: 2 },
  ],
  projectId: () => projectId,
});
afterEach(() => {
  vi.useRealTimers();
});
it('resolves the active project name from a fresh project list', () => {
  expect(activeProjectName(services('b'))).toBe('Lake Cabin');
  expect(activeProjectName(services(''))).toBeUndefined();
});
it('returns an identical snapshot on repeated reads so React cannot loop', () => {
  const source = services('a');
  expect(Object.is(activeProjectName(source), activeProjectName(source))).toBe(true);
  expect(source.projects()).not.toBe(source.projects());
});
it('clears a message after a moment but keeps a problem', () => {
  vi.useFakeTimers();
  const notice = new Notice();
  notice.say('Saved on this device');
  vi.advanceTimersByTime(3000);
  expect(notice.get()).toBe('');
  notice.say('Device storage is full', true);
  vi.advanceTimersByTime(60_000);
  expect(notice.get()).toBe('Device storage is full');
});
