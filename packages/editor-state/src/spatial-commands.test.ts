import type { EditorStore, Element } from './index';
import { expect, it } from 'vitest';
import {
  createEditorStore,
  roomAdded,
  doorwayAdded,
  spatialGestureCommitted,
  editUndone,
  editRedone,
  workspacePolicyChanged,
} from './index';
it('records one gesture as one undoable model transaction', (): void => {
  const store = createEditorStore();
  const room = firstRoom(store);
  store.dispatch(spatialGestureCommitted({ revision: 0, element: { ...room, x: 2 } }));
  expect(store.getState().workspace.past).toHaveLength(1);
  expect(
    store.getState().workspace.elements.find((e): boolean => e.id === 'F01')?.x,
  ).toBe(4.5);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements[0]?.x).toBe(0);
  store.dispatch(editRedone());
  expect(store.getState().workspace.elements[0]?.x).toBe(2);
});
it('rejects stale gestures, no-op moves and invalid bounds', (): void => {
  const store = createEditorStore();
  const room = firstRoom(store);
  store.dispatch(spatialGestureCommitted({ revision: 1, element: { ...room, x: 3 } }));
  store.dispatch(spatialGestureCommitted({ revision: 0, element: room }));
  store.dispatch(spatialGestureCommitted({ revision: 0, element: { ...room, x: 101 } }));
  expect(store.getState().workspace.past).toHaveLength(0);
});
it('reviewer role rejects room, opening and drag creation', (): void => {
  const store = createEditorStore();
  store.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  store.dispatch(roomAdded());
  store.dispatch(doorwayAdded('R01'));
  store.dispatch(
    spatialGestureCommitted({
      revision: 0,
      element: { ...firstRoom(store), x: 2 },
    }),
  );
  expect(store.getState().workspace.elements).toHaveLength(9);
});
it('adds a room with an entrance in one history step', (): void => {
  const store = createEditorStore();
  store.dispatch(roomAdded());
  const state = store.getState().workspace;
  expect(state.elements).toHaveLength(11);
  expect(state.past).toHaveLength(1);
  expect(state.elements.at(-1)?.opening?.roomId).toBe(state.elements.at(-2)?.id);
});

function firstRoom(store: EditorStore): Element {
  const room = store.getState().workspace.elements[0];
  if (!room) throw new Error('Missing fixture room');
  return room;
}
