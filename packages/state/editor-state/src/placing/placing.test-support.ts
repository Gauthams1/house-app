import { defaultBuilding, referenceVilla } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import {
  activeLevelChanged,
  createEditorStore,
  pieceSetDown,
  projectFileOpened,
} from '../index';
import type { EditorStore } from '../index';
import type { Element } from '../workspace-data';
import type { Piece } from './piece';
const villa = referenceVilla('Villa');
export function storeWith(file: ProjectFile, level = 'G'): EditorStore {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(file));
  store.dispatch(activeLevelChanged(level));
  return store;
}
export const villaStore = (level = 'G'): EditorStore => storeWith(villa, level);
export const blankStore = (): EditorStore =>
  storeWith({ version: 1, name: 'Blank', elements: [], building: defaultBuilding() });
/** Sets a piece down and returns what was added, or the reason why nothing was. */
export function setDown(store: EditorStore, piece: Piece): Element | string {
  const before = store.getState().workspace;
  const ids = new Set(before.elements.map((e): string => e.id));
  store.dispatch(pieceSetDown({ revision: before.revision, piece }));
  const { elements, commandError } = store.getState().workspace;
  return elements.filter((e): boolean => !ids.has(e.id)).at(-1) ?? commandError;
}
