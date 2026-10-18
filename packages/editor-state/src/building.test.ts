import { expect, it } from 'vitest';
import {
  createEditorStore,
  buildingCommandIssued,
  activeLevelChanged,
  roomAdded,
  editUndone,
  editRedone,
  projectFileOpened,
  workspacePolicyChanged,
} from './index';
import type { EditorStore } from './index';
import { parseProject, physicalWalls, applyBuildingCommand } from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
function issue(store: EditorStore, command: BuildingCommand): void {
  store.dispatch(
    buildingCommandIssued({ revision: store.getState().workspace.revision, command }),
  );
}
function setup(): EditorStore {
  const store = createEditorStore();
  issue(store, { type: 'initialize' });
  return store;
}
function file(store: EditorStore): ProjectFile {
  const { elements, building } = store.getState().workspace;
  return { version: 1, name: 'House', elements, ...(building ? { building } : {}) };
}
it('migrates a legacy plan explicitly and undoes the entire building', (): void => {
  const store = setup();
  expect(file(store).building?.levels[0]?.id).toBe('G');
  expect(file(store).elements[0]?.x).toBe(2);
  store.dispatch(editUndone());
  expect(file(store).building).toBeUndefined();
  expect(file(store).elements[0]?.x).toBe(0);
  store.dispatch(editRedone());
  expect(file(store).building).toBeDefined();
});
it('preserves plot, floors and nested finishes through JSON and opening', (): void => {
  const store = setup();
  issue(store, { type: 'level-add', kind: 'basement' });
  issue(store, { type: 'level-copy', id: 'G' });
  const saved = parseProject(JSON.stringify(file(store)));
  const reopened = createEditorStore();
  reopened.dispatch(projectFileOpened(saved));
  expect(file(reopened)).toEqual(saved);
  expect(reopened.getState().workspace.past).toHaveLength(0);
});
it('copies floor content with fresh identifiers and hosted links', (): void => {
  const store = setup();
  issue(store, { type: 'window', roomId: 'R01', wall: 'north' });
  issue(store, { type: 'level-copy', id: 'G' });
  const all = file(store).elements;
  const copied = all.filter((e): boolean => e.levelId === 'L1');
  const door = copied.find((e): boolean => e.kind === 'door');
  expect(new Set(all.map((e): string => e.id)).size).toBe(all.length);
  expect(copied.some((e): boolean => e.id === door?.opening?.roomId)).toBe(true);
  expect(copied.filter((e): boolean => e.kind === 'window')).toHaveLength(1);
});
it('creates negative basements and isolates placement by active floor', (): void => {
  const store = setup();
  issue(store, { type: 'level-add', kind: 'basement' });
  store.dispatch(activeLevelChanged('B1'));
  store.dispatch(roomAdded());
  expect(
    file(store).building?.levels.find((l): boolean => l.id === 'B1')?.elevation,
  ).toBe(-3);
  expect(file(store).elements.filter((e): boolean => e.levelId === 'B1')).toHaveLength(1);
});
it('rejects invalid plot atomically without consuming undo', (): void => {
  const store = setup();
  const before = file(store);
  const past = store.getState().workspace.past.length;
  if (!before.building) throw new Error('Missing building');
  issue(store, { type: 'plot', plot: { ...before.building.plot, left: 20 } });
  expect(file(store)).toEqual(before);
  expect(store.getState().workspace.past).toHaveLength(past);
  expect(store.getState().workspace.commandError).not.toBe('');
});
it('deletes a floor with circulation and restores all content in one undo', (): void => {
  const store = setup();
  issue(store, { type: 'level-copy', id: 'G' });
  issue(store, { type: 'circulation', kind: 'stair', from: 'G', to: 'L1' });
  const before = file(store);
  issue(store, { type: 'level-delete', id: 'L1' });
  expect(file(store).elements.some((e): boolean => !!e.circulation)).toBe(false);
  store.dispatch(editUndone());
  expect(file(store)).toEqual(before);
});
it('rejects reviewer and stale building commands', (): void => {
  const store = setup();
  store.dispatch(
    buildingCommandIssued({ revision: 0, command: { type: 'level-add', kind: 'upper' } }),
  );
  store.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  issue(store, { type: 'level-add', kind: 'upper' });
  expect(file(store).building?.levels).toHaveLength(1);
});
it('moves all floors and objects in one transaction', (): void => {
  const store = setup();
  issue(store, { type: 'level-copy', id: 'G' });
  const before = file(store);
  issue(store, { type: 'move', x: 3, y: 3 });
  expect(file(store).elements.map((e): number => e.x)).toEqual(
    before.elements.map((e): number => e.x + 1),
  );
  store.dispatch(editUndone());
  expect(file(store)).toEqual(before);
});
it('rotates four times back to identical physical room and opening positions', (): void => {
  const store = setup();
  issue(store, { type: 'window', roomId: 'R01', wall: 'north' });
  const before = file(store);
  for (let n = 0; n < 4; n += 1) issue(store, { type: 'rotate' });
  const room = file(store).elements.find((e): boolean => e.id === 'R01');
  expect(room).toEqual(before.elements.find((e): boolean => e.id === 'R01'));
  expect(file(store).elements.find((e): boolean => e.kind === 'window')?.opening).toEqual(
    before.elements.find((e): boolean => e.kind === 'window')?.opening,
  );
});
it('counts an adjacent room wall once', (): void => {
  const base = setup().getState().workspace.elements[0];
  if (!base) throw new Error('Missing room');
  const a = { ...base, x: 0, y: 0, width: 3, depth: 3 };
  const b = { ...a, id: 'other', x: 3 };
  const walls = physicalWalls([a, b]);
  expect(walls.reduce((sum, wall): number => sum + wall.length, 0)).toBe(21);
  expect(walls.filter((w): boolean => w.peers.length > 0)).toHaveLength(1);
});
it.each([-1, 0.5, 21, NaN])('rejects invalid floor counts %s', (upper): void => {
  expect(() =>
    applyBuildingCommand(file(setup()), { type: 'new', upper, basements: 0 }),
  ).toThrow();
});

it('opening another document invalidates commands based on the prior project revision', (): void => {
  const store = setup();
  const revision = store.getState().workspace.revision;
  store.dispatch(projectFileOpened(file(store)));
  store.dispatch(
    buildingCommandIssued({ revision, command: { type: 'level-add', kind: 'upper' } }),
  );
  expect(file(store).building?.levels).toHaveLength(1);
  expect(store.getState().workspace.commandError).toContain('older revision');
});
