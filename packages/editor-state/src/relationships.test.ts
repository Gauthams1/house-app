import { expect, it } from 'vitest';
import { defaultBuilding, parseProject } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
import {
  createEditorStore,
  projectFileOpened,
  buildingCommandIssued,
  editUndone,
  editRedone,
  elementChanged,
  elementDeleted,
  workspacePolicyChanged,
} from './index';
import type { EditorStore } from './index';
function setup(): EditorStore {
  const store = createEditorStore();
  store.dispatch(
    projectFileOpened({
      version: 1,
      name: 'Hosted objects',
      building: defaultBuilding(),
      elements: [
        {
          id: 'table',
          name: 'Table',
          kind: 'furniture',
          x: 3,
          y: 3,
          width: 2,
          depth: 1,
          height: 1,
          rotation: 0,
          material: 'wood',
          levelId: 'G',
        },
        {
          id: 'lamp',
          name: 'Lamp',
          kind: 'furniture',
          x: 4,
          y: 3,
          width: 0.2,
          depth: 0.2,
          rotation: 0,
          material: 'metal',
          levelId: 'G',
        },
      ],
    }),
  );
  return store;
}
function issue(store: EditorStore, command: BuildingCommand): void {
  store.dispatch(
    buildingCommandIssued({ revision: store.getState().workspace.revision, command }),
  );
}
const attach = { type: 'attach', id: 'lamp', hostId: 'table', frame: 'top' } as const;
it('supports one-transaction attach, host edits, undo/redo and reopening', () => {
  const store = setup();
  issue(store, attach);
  const a = store.getState().workspace;
  store.dispatch(
    elementChanged({
      ...a.elements[0],
      id: 'table',
      name: 'Table',
      kind: 'furniture',
      x: 5,
      y: 3,
      width: 2,
      depth: 1,
      rotation: 0,
      material: 'wood',
      height: 1,
    }),
  );
  expect(store.getState().workspace.elements[1]?.x).toBe(6);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements[1]?.x).toBe(4);
  store.dispatch(editRedone());
  const { elements, building } = store.getState().workspace;
  expect(
    parseProject(JSON.stringify({ version: 1, name: 'Saved', elements, building })),
  ).toMatchObject({ elements, building });
});
it('blocks dependent deletion in the direct UI reducer without throwing', () => {
  const store = setup();
  issue(store, attach);
  store.dispatch(elementDeleted('table'));
  expect(store.getState().workspace.commandError).toContain('lamp');
  expect(store.getState().workspace.past).toHaveLength(1);
  expect(store.getState().workspace.elements).toHaveLength(2);
});
it('rejects stale commands and reviewer writes without changing history', () => {
  const store = setup();
  store.dispatch(buildingCommandIssued({ revision: 0, command: attach }));
  expect(store.getState().workspace.past).toHaveLength(0);
  store.dispatch(workspacePolicyChanged({ readOnly: true, limit: 50 }));
  issue(store, attach);
  expect(store.getState().workspace.elements[1]?.attachment).toBeUndefined();
  expect(store.getState().workspace.commandError).toContain('read-only');
});
it('undoes an entire detach/delete batch in one action', () => {
  const store = setup();
  issue(store, attach);
  issue(store, {
    type: 'batch',
    commands: [
      { type: 'detach', id: 'lamp' },
      { type: 'delete-element', id: 'table' },
    ],
  });
  expect(store.getState().workspace.elements).toHaveLength(1);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements[1]?.attachment?.hostId).toBe('table');
});
