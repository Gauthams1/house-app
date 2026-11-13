import type { PayloadAction } from '@reduxjs/toolkit';
import { applyBuildingCommand } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
import type { WorkspaceState } from './workspace-types';
import { record, restore, snapshot } from './workspace-types';
import { commandMessage } from './command-error';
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
      const next = applyBuildingCommand(
        { version: 1, name: 'Project', ...snapshot(state) },
        action.payload.command,
      );
      if (
        JSON.stringify(snapshot(state)) ===
        JSON.stringify({
          elements: next.elements,
          ...(next.building ? { building: next.building } : {}),
        })
      )
        return;
      record(state);
      restore(state, next);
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
