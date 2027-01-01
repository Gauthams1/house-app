import { expect, it } from 'vitest';
import { createEditorStore, projectFileOpened } from '@house/editor-state';
import { exampleProjects } from '../projects/example-projects';
import { exportKinds, exportName } from './export-project';
it('calls every export after its project and after what is in it', () => {
  const store = createEditorStore();
  const [house] = exampleProjects;
  if (!house) throw new Error('No sample');
  store.dispatch(projectFileOpened({ ...house, name: 'Villa 3/4' }));
  const names = Object.values(exportKinds).map((kind) =>
    exportName(kind, store.getState()),
  );
  expect(names).toEqual([
    'Villa 3 4.json',
    'Villa 3 4, Ground floor.svg',
    'Villa 3 4, element schedule.csv',
    'Villa 3 4, wall quantities.json',
  ]);
});
it('leaves the floor out where a project has none', () => {
  const store = createEditorStore();
  const file = { version: 1 as const, name: 'Plan', elements: [] };
  store.dispatch(projectFileOpened(file));
  expect(exportName(exportKinds.svg, store.getState())).toBe('Plan.svg');
});
