import type { PayloadAction } from '@reduxjs/toolkit';
import { applyBuildingCommand } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
import type { WorkspaceState } from './workspace-types';
import { contents, record, restore } from './workspace-types';
import { commandMessage } from './command-error';
/** The name of the step that puts another house in the place of this one. */
export const houseReplaced = 'House replaced';
const startsOver = (command: BuildingCommand): boolean =>
  command.type === 'batch' ? command.commands.some(startsOver) : command.type === 'new';
function apply(state: WorkspaceState, command: BuildingCommand): void {
  const before = contents(state);
  const file = { version: 1 as const, name: 'Project', ...before };
  const next = applyBuildingCommand(file, command);
  if (JSON.stringify(before) === JSON.stringify(contents(next))) return;
  record(state);
  restore(state, {
    ...next,
    ...(startsOver(command) ? { step: houseReplaced } : {}),
  });
}
export const buildingReducers = {
  buildingCommandIssued(
    state: WorkspaceState,
    action: PayloadAction<{ revision: number; command: BuildingCommand }>,
  ): void {
    if (state.readOnly || state.revision !== action.payload.revision) {
      state.commandError = 'This edit is read-only or based on an older revision.';
      return;
    }
    state.commandError = '';
    try {
      apply(state, action.payload.command);
    } catch (error) {
      state.commandError = commandMessage(error, 'Invalid building edit.');
    }
  },
  commandErrorCleared(state: WorkspaceState): void {
    state.commandError = '';
  },
  activeLevelChanged(state: WorkspaceState, action: PayloadAction<string>): void {
    if (state.building?.levels.some((l): boolean => l.id === action.payload)) {
      state.activeLevel = action.payload;
      state.revision += 1;
    }
  },
};
