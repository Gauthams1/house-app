import { expect, it } from 'vitest';
import fixture from '@house/project-model/examples/test-mcp.house.json?raw';
import { createEditorStore, projectFileOpened } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { parseProject } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
import { issueBuildingCommand } from './useBuildingCommand';
function open(): EditorStore {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(parseProject(fixture)));
  return store;
}
function plot(store: EditorStore, change: object): BuildingCommand {
  const current = store.getState().workspace.building?.plot;
  if (!current) throw new Error('fixture has no plot');
  return { type: 'plot', plot: { ...current, ...change } };
}
it('returns an empty reason when the edit is applied', (): void => {
  const store = open();
  const { revision } = store.getState().workspace;
  expect(issueBuildingCommand(store, revision, plot(store, { rear: 2.5 }), true)).toBe(
    '',
  );
  expect(store.getState().workspace.past).toHaveLength(1);
});
it('returns the rejection reason and clears the shared banner only for inline fields', (): void => {
  const store = open();
  const { revision } = store.getState().workspace;
  const reason = 'House footprint must stay inside the plot setbacks.';
  expect(issueBuildingCommand(store, revision, plot(store, { width: 5 }))).toBe(reason);
  expect(store.getState().workspace.commandError).toBe(reason);
  expect(issueBuildingCommand(store, revision, plot(store, { width: 5 }), true)).toBe(
    reason,
  );
  expect(store.getState().workspace.commandError).toBe('');
  expect(store.getState().workspace.past).toHaveLength(0);
});
it('reports a stale render revision and leaves the committed plot alone', (): void => {
  const store = open();
  const { revision } = store.getState().workspace;
  issueBuildingCommand(store, revision, plot(store, { rear: 2.5 }), true);
  const stale = issueBuildingCommand(store, revision, plot(store, { rear: 3 }), true);
  expect(stale).toBe('This edit is read-only or based on an older revision.');
  expect(store.getState().workspace.building?.plot.rear).toBe(2.5);
  expect(store.getState().workspace.past).toHaveLength(1);
});
