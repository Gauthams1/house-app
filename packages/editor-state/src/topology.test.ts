import { expect, it } from 'vitest';
import { defaultBuilding, parseProject } from '@house/project-model';
import type { ModelElement, BuildingCommand } from '@house/project-model';
import {
  createEditorStore,
  projectFileOpened,
  buildingCommandIssued,
  editUndone,
  editRedone,
  workspacePolicyChanged,
} from './index';
import type { EditorStore } from './index';
function setup(): EditorStore {
  const store = createEditorStore();
  const room: ModelElement = {
    id: 'A',
    name: 'Living',
    kind: 'room',
    levelId: 'G',
    x: 3,
    y: 3,
    width: 4,
    depth: 6,
    rotation: 0,
    material: 'wood',
  };
  store.dispatch(
    projectFileOpened({
      version: 1,
      name: 'Test',
      building: defaultBuilding(),
      elements: [room, { ...room, id: 'B', name: 'Dining', x: 7 }],
    }),
  );
  return store;
}
function issue(store: EditorStore, command: BuildingCommand): void {
  store.dispatch(
    buildingCommandIssued({ revision: store.getState().workspace.revision, command }),
  );
}
function shared(store: EditorStore): ModelElement {
  const state = store.getState().workspace;
  const id = state.elements.find((e) => e.id === 'A')?.wallBindings?.east;
  const wall = state.elements.find((e) => e.id === id);
  if (!wall) throw new Error('Missing shared wall');
  return wall;
}
it('migrates and edits through Redux with one undo, redo and complete persistence', () => {
  const store = setup();
  issue(store, { type: 'topology-migrate' });
  issue(store, { type: 'element', element: { ...shared(store), x: 8 } });
  expect(store.getState().workspace.past).toHaveLength(2);
  store.dispatch(editUndone());
  expect(shared(store).x).toBe(7);
  store.dispatch(editRedone());
  const { elements, building } = store.getState().workspace;
  expect(
    parseProject(JSON.stringify({ version: 1, name: 'Saved', elements, building }))
      .elements,
  ).toEqual(elements);
  expect(shared(store).x).toBe(8);
});
it('rejects stale, reviewer and collapsed boundary edits without history changes', () => {
  const store = setup();
  issue(store, { type: 'topology-migrate' });
  issue(store, { type: 'element', element: { ...shared(store), x: 12 } });
  expect(store.getState().workspace.past).toHaveLength(1);
  store.dispatch(
    buildingCommandIssued({
      revision: 0,
      command: { type: 'element', element: { ...shared(store), x: 8 } },
    }),
  );
  store.dispatch(workspacePolicyChanged({ readOnly: true, limit: 50 }));
  issue(store, { type: 'element', element: { ...shared(store), x: 8 } });
  expect(shared(store).x).toBe(7);
  expect(store.getState().workspace.past).toHaveLength(1);
});
