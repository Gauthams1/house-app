import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ProjectFile } from '@house/project-model';
import { ProjectLibraryService } from './project-library';
import { libraryKey, parseLibrary } from './project-library-storage';
import { MemoryStorage } from './storage-fixture';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
/** The house that Home puts into every new list. */
const sample = '4-floor house with garage';
const named = (name: string): ProjectFile => ({ version: 1, name, elements: [] });
/** Two windows with the same list. The first one has "Mine" open, the other one "Yours". */
function windows(): Record<'here' | 'there', ProjectLibraryService> {
  const here = new ProjectLibraryService();
  here.initialize(named('Mine'), true);
  const there = new ProjectLibraryService();
  there.create(named('Yours'), there.initialize(named('Mine'), true), true);
  return { here, there };
}
const stored = (): string[] =>
  parseLibrary(localStorage.getItem(libraryKey) ?? '').projects.map((p) => p.file.name);
it('keeps a project that was added in another window', (): void => {
  const { here } = windows();
  here.save(named('Mine, edited'), true);
  expect(stored()).toEqual(['Mine, edited', sample, 'Yours']);
});
it('opens a project as another window left it', (): void => {
  const { here, there } = windows();
  here.save(named('Mine, edited'), true);
  there.save(named('Yours, edited'), true);
  const { id = '' } = here.projects().at(-1) ?? {};
  expect(here.open(id, named('Mine, edited'), true).name).toBe('Yours, edited');
  expect(stored()).toEqual(['Mine, edited', sample, 'Yours, edited']);
});
it('leaves the open project as another window changed it, when it was not changed here', (): void => {
  const { here, there } = windows();
  const mine = named('Mine');
  here.save(mine, true);
  const { id: other = '' } = here.projects()[1] ?? {};
  there.open(here.activeId(), named('Yours'), true);
  there.save(named('Mine, edited there'), true);
  here.save(mine, true);
  here.open(other, mine, true);
  expect(stored()).toEqual(['Mine, edited there', sample, 'Yours']);
});
it('keeps the project that is open here when another window moves it to Trash', (): void => {
  const { here, there } = windows();
  there.setTrashed(here.activeId(), true, named('Yours'), true);
  here.save(named('Mine, edited'), true);
  expect(stored()).toEqual(['Mine, edited', sample, 'Yours']);
  expect(here.projects().some((p) => p.deletedAt)).toBe(false);
});
it('leaves a list alone that another window wrote in a way it cannot read', (): void => {
  const { here } = windows();
  localStorage.setItem(libraryKey, '{"version":3}');
  expect((): void => {
    here.save(named('Mine, edited'), true);
  }).toThrow();
  expect(localStorage.getItem(libraryKey)).toBe('{"version":3}');
});
