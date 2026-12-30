import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  buildingCommandIssued,
  editRedone,
  editUndone,
  roomAdded,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import { createRendererStore } from '../rendererStore';
import { currentProject } from './project-transfer';
import { earlierVersions } from './recovery-storage';
import { MemoryStorage } from './storage-fixture';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
const newHouse = { type: 'new', upper: 1, basements: 0 } as const;
function issue(store: EditorStore, command: BuildingCommand): void {
  const { revision } = store.getState().workspace;
  store.dispatch(buildingCommandIssued({ revision, command }));
}
const replaced = (): unknown[] =>
  earlierVersions().flatMap(({ kind, text }): unknown[] =>
    kind === 'replaced' ? [JSON.parse(text)] : [],
  );
it.each<BuildingCommand>([newHouse, { type: 'batch', commands: [newHouse] }])(
  'keeps the house that a new one replaces as a version',
  (command): void => {
    const store = createRendererStore();
    store.dispatch(roomAdded());
    const work = currentProject(store);
    issue(store, command);
    expect(currentProject(store).elements).toEqual([]);
    expect(replaced()).toEqual([work]);
  },
);
it('takes neither Undo nor work on the new house for a replacement', (): void => {
  const store = createRendererStore();
  store.dispatch(roomAdded());
  const work = currentProject(store);
  issue(store, newHouse);
  issue(store, { type: 'room', levelId: 'G' });
  store.dispatch(editUndone());
  store.dispatch(editUndone());
  store.dispatch(editRedone());
  expect(replaced()).toEqual([work]);
});
