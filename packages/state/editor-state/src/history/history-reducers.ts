import type { PayloadAction } from '@reduxjs/toolkit';
import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { contents, record, restore, snapshot } from '../workspace-types';
import type { WorkspaceSnapshot, WorkspaceState } from '../workspace-types';
/** Every state of this session, oldest first. The current one stands at `past.length`. */
export function statesOf(state: WorkspaceState): WorkspaceSnapshot[] {
  return [...state.past, snapshot(state), ...[...state.future].reverse()];
}
function turnTo(state: WorkspaceState, at: number): void {
  if (state.readOnly || at === state.past.length) return;
  const states = statesOf(state);
  const target = states[at];
  if (!target) return;
  state.past = states.slice(0, at);
  state.future = states.slice(at + 1).reverse();
  restore(state, target);
  state.revision += 1;
}
export const historyReducers = {
  editUndone(state: WorkspaceState): void {
    turnTo(state, state.past.length - 1);
  },
  editRedone(state: WorkspaceState): void {
    turnTo(state, state.past.length + 1);
  },
  /** Goes straight to one of the states: 0 is the one before the first step. */
  historyStepChosen(state: WorkspaceState, action: PayloadAction<number>): void {
    turnTo(state, action.payload);
  },
  /** Brings an earlier version back as one step, so that undo returns to what was there. */
  versionRestored(
    state: WorkspaceState,
    action: PayloadAction<{ file: ProjectFile; name: string }>,
  ): void {
    if (state.readOnly) return;
    const { elements, building } = projectFileSchema.parse(action.payload.file);
    const version = { elements, ...(building ? { building } : {}) };
    if (JSON.stringify(contents(state)) === JSON.stringify(version)) return;
    record(state);
    restore(state, { ...version, step: `${action.payload.name}, restored` });
  },
};
