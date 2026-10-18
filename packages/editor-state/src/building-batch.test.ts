import { expect, it } from 'vitest';
import { createEditorStore } from './index';
import { buildingCommandIssued, editUndone } from './workspace-slice';
import { buildingCommandSchema } from '@house/project-model';
it('commits a complete building batch as one Undo', (): void => {
  const store = createEditorStore();
  const before = store.getState().workspace;
  store.dispatch(
    buildingCommandIssued({
      revision: before.revision,
      command: {
        type: 'batch',
        commands: [
          { type: 'new', upper: 2, basements: 1 },
          { type: 'room', levelId: 'L2' },
        ],
      },
    }),
  );
  expect(store.getState().workspace.building?.levels).toHaveLength(4);
  expect(store.getState().workspace.elements).toHaveLength(1);
  expect(store.getState().workspace.past).toHaveLength(1);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements).toEqual(before.elements);
  expect(store.getState().workspace.building).toEqual(before.building);
});
it('rejects a mixed invalid batch without partial edits/history', (): void => {
  const store = createEditorStore();
  const before = store.getState().workspace;
  store.dispatch(
    buildingCommandIssued({
      revision: before.revision,
      command: {
        type: 'batch',
        commands: [
          { type: 'new', upper: 1, basements: 0 },
          { type: 'room', levelId: 'missing' },
        ],
      },
    }),
  );
  expect(store.getState().workspace.elements).toEqual(before.elements);
  expect(store.getState().workspace.building).toEqual(before.building);
  expect(store.getState().workspace.past).toEqual(before.past);
  expect(store.getState().workspace.commandError).not.toBe('');
});
it.each([
  { commands: [] },
  { commands: Array.from({ length: 101 }, () => ({ type: 'initialize' })) },
  { commands: [{ type: 'batch', commands: [{ type: 'initialize' }] }] },
])('rejects empty, oversized and nested batches', ({ commands }): void => {
  expect(buildingCommandSchema.safeParse({ type: 'batch', commands }).success).toBe(
    false,
  );
});
