import { expect, it, vi } from 'vitest';
import { createEditorStore, defaultPreferences } from '@house/editor-state';
import { emptyPlotSize } from '@house/plan-view';
import type { ProjectFile } from '@house/project-model';
import { exampleProjects, formerName } from '../projects/example-projects';
import { readLibrary } from '../projects/project-library-storage';
import { currentProject } from '../projects/project-transfer';
import { longestName, startingProject } from '../projects/starting-project';
import {
  dayOf,
  fitsCorner,
  floorLabel,
  isSample,
  plotLabel,
  sizeLabel,
  timeOf,
} from './project-facts';
import { shelfSize } from './shelf-scale';
import { startingModels } from './starting-models';
import { namedLike } from './useSavedProjects';

const made = (kind: string): ProjectFile =>
  startingProject('House', kind, defaultPreferences);

it('says a size in the unit of the preferences, without empty decimals', (): void => {
  expect(sizeLabel(28, 36.128, 'm')).toBe('28 × 36.13 m');
  expect(sizeLabel(28, 36.128, 'mm')).toBe('28000 × 36128 mm');
  expect(sizeLabel(3.048, 6, 'ft')).toBe('10 × 19.69 ft');
});
it('describes a project by its floors and its plot', (): void => {
  const villa = made('reference-villa');
  expect([floorLabel(villa), plotLabel(villa, 'm')]).toEqual([
    '3 floors',
    '28 × 36.13 m plot',
  ]);
  const old: ProjectFile = { version: 1, name: 'House', elements: [] };
  expect([floorLabel(old), plotLabel(old, 'm')]).toEqual(['1 floor', '']);
});
it('writes a day like the rest of the app, whatever the language of the Mac', (): void => {
  const time = new Date(2026, 11, 30, 14, 5).getTime();
  expect(dayOf(time)).toBe('30 Dec 2026');
  expect(timeOf(time)).toBe('30 December 2026 at 14:05');
});
it('takes a name that is as long as the name of a project can be', (): void => {
  const named = (name: string): ProjectFile =>
    startingProject(name, 'blank', defaultPreferences);
  expect(named('x'.repeat(longestName)).name).toHaveLength(80);
  expect(() => named('x'.repeat(longestName + 1))).toThrow();
});
it('calls the houses of a new library samples until something in them changes', (): void => {
  vi.stubGlobal('localStorage', { getItem: () => null });
  const { projects } = readLibrary(currentProject(createEditorStore()));
  vi.unstubAllGlobals();
  expect(projects).toHaveLength(2);
  for (const { file } of projects) {
    expect(isSample(file)).toBe(true);
    expect(isSample({ ...file, elements: file.elements.slice(1) })).toBe(false);
  }
  expect(isSample(made('reference-villa'))).toBe(false);
});
it('knows its sample in a library from before the house was renamed', (): void => {
  const house = exampleProjects[0];
  if (!house) throw new Error('No sample');
  expect(house.name).toBe('4-floor house with garage');
  expect(isSample(house)).toBe(true);
  expect(isSample({ ...house, name: formerName })).toBe(true);
  expect(isSample({ ...house, name: 'My house' })).toBe(false);
});
it('lets only a short name lie in the corner of the plot', (): void => {
  const villa = made('reference-villa');
  expect(fitsCorner({ ...villa, name: 'Reference villa' })).toBe(true);
  expect(fitsCorner({ ...villa, name: 'Reference villa with a veranda' })).toBe(false);
  expect(fitsCorner({ version: 1, name: 'House', elements: [] })).toBe(false);
});
it('offers every example house and makes the project that it shows', (): void => {
  const offered = startingModels(defaultPreferences);
  const kinds = offered.map((m): string => m.kind);
  expect(exampleProjects.filter((p) => !kinds.includes(p.name))).toEqual([]);
  expect(new Set(offered.map((m): string => m.name)).size).toBe(offered.length);
  expect(offered.map((m): string => m.file.name)).toEqual(
    offered.map((m): string => m.name),
  );
});
it('takes the scale of the shelf from its largest house', (): void => {
  const small = shelfSize([made('Glass pavilion')]);
  const both = shelfSize([made('Glass pavilion'), made('henderson-residence')]);
  expect(shelfSize([])).toEqual(small);
  expect(both.width).toBeGreaterThan(small.width);
  expect(both).toEqual(shelfSize([made('henderson-residence')]));
});
it('has room on the shelf for a new project, and for a large plot without a house', (): void => {
  expect(shelfSize([])).toEqual(emptyPlotSize());
  const { building, ...blank } = made('blank');
  if (!building) throw new Error('No plot');
  const plot = { ...building.plot, width: 60, depth: 40 };
  const large = shelfSize([{ ...blank, building: { ...building, plot } }]);
  expect(large).toEqual(emptyPlotSize(plot));
  expect(large.width).toBeGreaterThan(shelfSize([]).width);
});
it('finds a project by any part of its name', (): void => {
  const projects = ['Reference villa', 'Sea house'].map((name, i) => ({
    id: String(i),
    updatedAt: 0,
    file: { ...made('blank'), name },
  }));
  expect(namedLike(projects, ' VILLA ').map((p) => p.id)).toEqual(['0']);
  expect(namedLike(projects, '').map((p) => p.id)).toEqual(['0', '1']);
});
