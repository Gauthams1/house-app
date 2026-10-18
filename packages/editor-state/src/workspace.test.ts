import { describe, expect, it } from 'vitest';
import { createEditorStore } from './index';
import {
  elementChanged,
  elementDeleted,
  furnitureAdded,
  editUndone,
  editRedone,
} from './workspace-slice';
import type { Element } from './workspace-data';
function setup(): { store: ReturnType<typeof createEditorStore>; sofa: Element } {
  const store = createEditorStore();
  const sofa = store
    .getState()
    .workspace.elements.find((item): boolean => item.id === 'F01');
  if (!sofa) throw new Error('Missing sofa');
  return { store, sofa };
}
describe('adaptive BIM workspace commands', (): void => {
  it('starts with seven rooms, entrance and sofa in isolated stores', (): void => {
    const { store } = setup();
    store.dispatch(elementDeleted('R01'));
    expect(createEditorStore().getState().workspace.elements).toHaveLength(9);
    expect(store.getState().workspace.elements).toHaveLength(7);
  });
  it('restores deletions and supports redo', (): void => {
    const { store, sofa } = setup();
    store.dispatch(elementDeleted(sofa.id));
    expect(store.getState().workspace.elements).not.toContainEqual(sofa);
    store.dispatch(editUndone());
    expect(store.getState().workspace.elements).toContainEqual(sofa);
    store.dispatch(editRedone());
    expect(store.getState().workspace.elements).not.toContainEqual(sofa);
  });
  it('clears redo after a new edit', (): void => {
    const { store, sofa } = setup();
    store.dispatch(elementDeleted(sofa.id));
    store.dispatch(editUndone());
    store.dispatch(elementChanged({ ...sofa, rotation: 90 }));
    expect(store.getState().workspace.future).toHaveLength(0);
    store.dispatch(editRedone());
    expect(store.getState().workspace.elements).toContainEqual({ ...sofa, rotation: 90 });
  });
});
describe('validation and furnishing', (): void => {
  it.each([-1, 0, 21, NaN, Infinity])(
    'rejects invalid width %s without history',
    (width): void => {
      const { store, sofa } = setup();
      store.dispatch(elementChanged({ ...sofa, width }));
      expect(store.getState().workspace.revision).toBe(0);
      expect(store.getState().workspace.elements).toContainEqual(sofa);
    },
  );
  it.each(['', '   ', 'a'.repeat(121)])('rejects invalid names', (name): void => {
    const { store, sofa } = setup();
    store.dispatch(elementChanged({ ...sofa, name }));
    expect(store.getState().workspace.past).toHaveLength(0);
  });
  it('rejects out of range positions', (): void => {
    const { store, sofa } = setup();
    store.dispatch(elementChanged({ ...sofa, x: 101 }));
    expect(store.getState().workspace.revision).toBe(0);
  });
  it('adds furniture with unique ids after delete and undo', (): void => {
    const { store } = setup();
    store.dispatch(furnitureAdded());
    store.dispatch(furnitureAdded());
    store.dispatch(editUndone());
    store.dispatch(furnitureAdded());
    const ids = elementIds(store.getState().workspace.elements);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('applies material independently and can undo', (): void => {
    const { store, sofa } = setup();
    store.dispatch(elementChanged({ ...sofa, material: 'timber' }));
    store.dispatch(editUndone());
    expect(store.getState().workspace.elements).toContainEqual(sofa);
  });
  it('bounds history to 50 snapshots', (): void => {
    const { store, sofa } = setup();
    for (let index = 0; index < 60; index += 1)
      store.dispatch(elementChanged({ ...sofa, rotation: index }));
    expect(store.getState().workspace.past).toHaveLength(50);
  });
  it('ignores unknown ids without revision changes', (): void => {
    const { store, sofa } = setup();
    store.dispatch(elementDeleted('missing'));
    store.dispatch(elementChanged({ ...sofa, id: 'missing' }));
    expect(store.getState().workspace.revision).toBe(0);
  });
});

function elementIds(elements: Element[]): string[] {
  return elements.map((item): string => item.id);
}
