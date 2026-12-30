import { it, expect } from 'vitest';
import { referenceVilla } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
import {
  createEditorStore,
  projectFileOpened,
  buildingCommandIssued,
  editUndone,
  editRedone,
  workspacePolicyChanged,
} from './index';
function setup(): ReturnType<typeof createEditorStore> {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(referenceVilla('Reference')));
  return store;
}
const column = (x: number): ModelElement => ({
  ...{ id: 'A900', name: 'Column', kind: 'component', levelId: 'G', x, y: 8 },
  ...{ width: 0.3, depth: 0.3, height: 3, rotation: 0, material: 'plaster' },
  architecture: { type: 'column', offset: 0, anchor: 'building' },
});
function staged(): {
  s: ReturnType<typeof createEditorStore>;
  count: number;
  action: ReturnType<typeof buildingCommandIssued>;
} {
  const s = setup();
  const state = s.getState().workspace;
  const action = buildingCommandIssued({
    revision: state.revision,
    command: { type: 'insert', element: column(4) },
  });
  s.dispatch(action);
  return { s, count: state.elements.length, action };
}
it('component creation is one undo boundary', () => {
  const { s, count } = staged();
  expect(s.getState().workspace.elements).toHaveLength(count + 1);
  expect(s.getState().workspace.past).toHaveLength(1);
  s.dispatch(editUndone());
  expect(s.getState().workspace.elements).toHaveLength(count);
  s.dispatch(editRedone());
  expect(s.getState().workspace.elements).toHaveLength(count + 1);
});
it('stale and reviewer commands preserve architectural elements', () => {
  const { s, count, action } = staged();
  s.dispatch(action);
  expect(s.getState().workspace.past).toHaveLength(1);
  s.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  s.dispatch(
    buildingCommandIssued({
      revision: s.getState().workspace.revision,
      command: { type: 'delete-element', id: 'V1' },
    }),
  );
  expect(s.getState().workspace.elements).toHaveLength(count + 1);
});
it('invalid component bounds roll back atomically and preserve history', () => {
  const s = setup();
  const state = s.getState().workspace;
  s.dispatch(
    buildingCommandIssued({
      revision: state.revision,
      command: { type: 'insert', element: column(40) },
    }),
  );
  expect(s.getState().workspace.elements).toEqual(state.elements);
  expect(s.getState().workspace.past).toHaveLength(0);
  expect(s.getState().workspace.commandError).not.toBe('');
});
