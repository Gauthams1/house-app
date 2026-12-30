import type { PayloadAction } from '@reduxjs/toolkit';
import { bindRoom, projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import type { Element } from '../workspace-data';
import { record, restore, snapshot } from '../workspace-types';
import type { WorkspaceSnapshot, WorkspaceState } from '../workspace-types';
import type { Piece } from './piece';
import { previewPiece, REFUSED, withRoom } from './piece-problem';
export const pieceReducers = {
  /**
   * Sets one piece down where it is shown: one undo step, or no change at all and the
   * reason in `commandError`.
   */
  pieceSetDown(
    state: WorkspaceState,
    action: PayloadAction<{ revision: number; piece: Piece }>,
  ): void {
    if (state.readOnly || state.revision !== action.payload.revision)
      state.commandError = 'This edit is read-only or based on an older revision.';
    else setDown(state, action.payload.piece);
  },
};
function setDown(state: WorkspaceState, piece: Piece): void {
  const file = snapshot(state);
  const place = { ...file, activeLevel: state.activeLevel };
  const { element, problem } = previewPiece(place, piece);
  const next = element && !problem ? withPiece(file, element) : undefined;
  if (next) {
    record(state);
    restore(state, next);
  } else state.commandError = problem || REFUSED;
}
/** The whole file with the piece in it, or undefined when the model does not allow it. */
function withPiece(file: WorkspaceSnapshot, element: Element): ProjectFile | undefined {
  const elements = [...file.elements];
  if (element.kind === 'room' && elements.some((e): boolean => !!e.wallBindings))
    bindRoom(element, elements);
  elements.push(element);
  const { building } = file;
  const result = projectFileSchema.safeParse({
    version: 1,
    name: 'Project',
    elements,
    building:
      building && element.kind === 'room' ? withRoom(building, element) : building,
  });
  return result.success ? result.data : undefined;
}
