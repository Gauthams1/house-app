import { beforeEach, expect, it } from 'vitest';
import { referenceVilla } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
import {
  buildingCommandIssued,
  createEditorStore,
  editRedone,
  editUndone,
  elementChanged,
  elementDeleted,
  historyStepChosen,
  historySteps,
  pieceSetDown,
  projectFileOpened,
  versionRestored,
  workspacePolicyChanged,
} from '../index';
import type { EditorStore } from '../index';
import type { Element } from '../workspace-data';
let store: EditorStore;
beforeEach(() => {
  store = createEditorStore();
  store.dispatch(projectFileOpened(referenceVilla('Villa')));
});
const workspace = (): ReturnType<EditorStore['getState']>['workspace'] =>
  store.getState().workspace;
const names = (): string[] => historySteps(workspace()).map((step) => step.name);
const issue = (command: BuildingCommand): string | undefined => {
  const { revision } = workspace();
  store.dispatch(buildingCommandIssued({ revision, command }));
  return names()[0];
};
const find = (id: string): Element => {
  const element = workspace().elements.find((e) => e.id === id);
  if (!element) throw new Error(`No ${id}`);
  return element;
};
const change = (id: string, values: Partial<Element>): string | undefined => {
  store.dispatch(elementChanged({ ...find(id), ...values }));
  return names()[0];
};
const floors = (): string[] => workspace().building?.levels.map((l) => l.id) ?? [];
it('lists the newest step first and marks what is undone', () => {
  expect(names()).toEqual([]);
  change('D4', { width: 1.1 });
  change('I5', { rotation: find('I5').rotation + 90 });
  store.dispatch(editUndone());
  expect(historySteps(workspace())).toEqual([
    { at: 2, name: 'Bedroom 2 bed rotated 90°', when: 'undone' },
    { at: 1, name: 'D4 width 0.90 → 1.10', when: 'now' },
    { at: 0, name: 'Before these changes', when: 'earlier' },
  ]);
});
it('goes straight to any step and back, and keeps all of them', () => {
  const start = workspace().elements;
  for (const width of [1.1, 1, 0.8]) change('D4', { width });
  const all = names();
  store.dispatch(historyStepChosen(0));
  expect(workspace().elements).toEqual(start);
  const undone = historySteps(workspace()).map((step) => step.when);
  expect(undone).toEqual(['undone', 'undone', 'undone', 'now']);
  store.dispatch(historyStepChosen(2));
  expect(find('D4').width).toBe(1);
  expect(names()).toEqual(all);
});
it('drops the undone steps when something else is done', () => {
  change('D4', { width: 1.1 });
  store.dispatch(editUndone());
  change('D4', { width: 1 });
  expect(names()).toEqual(['D4 width 0.90 → 1.00', 'Before these changes']);
});
it('changes nothing for a reviewer or for a step that is not there', () => {
  change('D4', { width: 1.1 });
  store.dispatch(historyStepChosen(9));
  store.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  store.dispatch(historyStepChosen(0));
  store.dispatch(versionRestored({ file: referenceVilla('Villa'), name: 'Saved' }));
  expect(find('D4').width).toBe(1.1);
});
it('restores a version as a step of its own', () => {
  const version = referenceVilla('Villa');
  store.dispatch(versionRestored({ file: version, name: 'Saved at 15:28' }));
  expect(names()).toEqual([]);
  change('D4', { width: 1.1 });
  store.dispatch(versionRestored({ file: version, name: 'Saved at 15:28' }));
  expect(find('D4').width).toBe(0.9);
  expect(names()[0]).toBe('Saved at 15:28, restored');
  store.dispatch(editUndone());
  store.dispatch(editRedone());
  expect(names()[0]).toBe('Saved at 15:28, restored');
});
it('names what was done to floors', () => {
  expect(issue({ type: 'level-add', kind: 'upper' })).toBe('Second added');
  expect(issue({ type: 'level-copy', id: 'L1' })).toBe('First duplicated');
  const copy = floors().at(-1) ?? '';
  expect(issue({ type: 'level-delete', id: copy })).toBe('First copy deleted');
  const first = workspace().building?.levels.find((l) => l.id === 'L1');
  if (!first) throw new Error('No first floor');
  expect(issue({ type: 'level-edit', level: { ...first, name: 'Upstairs' } })).toBe(
    'First renamed Upstairs',
  );
  expect(issue({ type: 'level-edit', level: { ...first, height: 3.1 } })).toBe(
    'Upstairs renamed First',
  );
});
it('names what was done to the plot and the house', () => {
  const plot = workspace().building?.plot;
  if (!plot) throw new Error('No plot');
  const { width, north } = plot;
  expect(issue({ type: 'plot', plot: { ...plot, width: width + 2 } })).toBe(
    `Plot width ${width.toFixed(2)} → ${(width + 2).toFixed(2)}`,
  );
  const turned = { ...plot, width: width + 2, north: 15 };
  expect(issue({ type: 'plot', plot: turned })).toBe(
    `North angle ${String(north)}° → 15°`,
  );
  expect(issue({ type: 'plot', plot })).toBe('Plot changed');
  expect(issue({ type: 'new', upper: 1, basements: 0 })).toBe('House replaced');
});
it('names what was added and deleted', () => {
  expect(issue({ type: 'doorway', roomId: 'G2' })).toMatch(/^Door added to Bedroom 2/);
  store.dispatch(elementDeleted('I5'));
  expect(names()[0]).toBe('Bedroom 2 bed deleted');
  store.dispatch(elementDeleted('G2'));
  expect(names()[0]).toBe('Bedroom 2 deleted');
});
it('names a room that makes the house larger, not the house', () => {
  const before = workspace().building?.footprint;
  if (!before) throw new Error('No house');
  const place = { x: before.x + before.width - 1, y: before.y, width: 3, depth: 3 };
  const piece = { kind: 'room' as const, material: 'MAT-005', ...place };
  store.dispatch(pieceSetDown({ revision: workspace().revision, piece }));
  expect(workspace().commandError).toBe('');
  expect(workspace().building?.footprint.width).toBeGreaterThan(before.width);
  expect(names()[0]).toBe(`${workspace().elements.at(-1)?.name ?? ''} added`);
});
it.each<[string, Partial<Element>, string]>([
  ['I5', { x: 5.5, y: 13.1 }, 'Bedroom 2 bed moved'],
  ['I5', { x: 5.5 }, 'Bedroom 2 bed moved'],
  ['I5', { width: 1.6, depth: 1.9 }, 'I5 size 1.80 × 2.10 → 1.60 × 1.90'],
  ['I5', { rotation: 30 }, 'I5 rotation 0° → 30°'],
  ['I5', { name: 'Guest bed' }, 'I5 renamed Guest bed'],
  ['G2', { material: 'MAT-003' }, 'G2 floor finish Feature stone cladding'],
])('names a change of %s: %j', (id, values, name) => {
  expect(change(id, values)).toBe(name);
});
