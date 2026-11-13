import {
  buildingCommandIssued,
  createEditorStore,
  editUndone,
  projectFileOpened,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { BuildingCommand, ModelElement } from '@house/project-model';
import { expect, it } from 'vitest';
import { fixtureProject } from './mcp-read.test-support';
function open(): EditorStore {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(fixtureProject()));
  return store;
}
function change(store: EditorStore, id: string, patch: Partial<ModelElement>): void {
  const { elements, revision } = store.getState().workspace;
  const found = elements.find((e): boolean => e.id === id);
  if (!found) throw new Error(`fixture has no ${id}`);
  const command: BuildingCommand = { type: 'element', element: { ...found, ...patch } };
  store.dispatch(buildingCommandIssued({ revision, command }));
}
const elements = (store: EditorStore): string =>
  JSON.stringify(store.getState().workspace.elements);
function frozen(store: EditorStore): string {
  const { building, past, future, revision } = store.getState().workspace;
  return JSON.stringify({ e: elements(store), building, past, future, revision });
}
it('rejects a car dragged outside the plot with the reason and writes no history entry', (): void => {
  const store = open();
  const before = frozen(store);
  change(store, 'F1', { x: 60 });
  const { commandError } = store.getState().workspace;
  expect(commandError).toContain('Car 1 (F1) would extend outside the plot');
  expect(commandError).toContain('31.00 × 32.64 m');
  expect(frozen(store)).toBe(before);
  expect(store.getState().workspace.past).toHaveLength(0);
});
it('records exactly one undo step for an in-plot move and restores it on undo', (): void => {
  const store = open();
  const before = elements(store);
  change(store, 'F1', { y: 8 });
  expect(store.getState().workspace.commandError).toBe('');
  expect(store.getState().workspace.past).toHaveLength(1);
  expect(elements(store)).not.toBe(before);
  store.dispatch(editUndone());
  expect(elements(store)).toBe(before);
});
it('does not block an unrelated edit of a legacy car that already overhangs', (): void => {
  const store = open();
  change(store, 'F1', { name: 'Hatchback' });
  expect(store.getState().workspace.commandError).toBe('');
  expect(store.getState().workspace.past).toHaveLength(1);
  expect(
    store.getState().workspace.elements.find((e): boolean => e.id === 'F1')?.name,
  ).toBe('Hatchback');
});
