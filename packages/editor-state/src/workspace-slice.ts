import { buildingReducers } from './building-reducers';
import { changedElements, deletedElements, nextElementId } from '@house/project-model';
import { record, snapshot, restore } from './workspace-types';
import type { WorkspaceState } from './workspace-types';
import { spatialReducers, acceptElements } from './spatial-reducers';
import { projectFileOpened } from './project-actions';
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { assetInstance } from './asset-commands';
import { projectFileSchema } from '@house/project-model';
import { elements } from './workspace-data';
import type { Element } from './workspace-data';
const initialState: WorkspaceState = {
  elements,
  activeLevel: 'G',
  commandError: '',
  past: [],
  future: [],
  revision: 0,
  maxHistory: 50,
  readOnly: false,
};
const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  extraReducers: (builder): void => {
    builder.addCase(projectFileOpened, (state, action): void => {
      state.activeLevel =
        action.payload.building?.levels.find((l): boolean => l.kind === 'ground')?.id ??
        'G';
      restore(state, action.payload);
      state.past = [];
      state.future = [];
      state.revision += 1;
    });
  },
  reducers: {
    ...spatialReducers,
    ...buildingReducers,
    workspaceLoaded(state, action: PayloadAction<Element[]>): void {
      const result = projectFileSchema.safeParse({
        version: 1,
        name: 'Project',
        elements: action.payload,
      });
      if (!result.success) return;
      restore(state, result.data);
      state.past = [];
      state.future = [];
      state.revision += 1;
    },
    workspacePolicyChanged(
      state,
      action: PayloadAction<{ limit: number; readOnly: boolean }>,
    ): void {
      state.maxHistory = action.payload.limit;
      state.readOnly = action.payload.readOnly;
      state.past = state.past.slice(-state.maxHistory);
    },
    elementChanged(state, action: PayloadAction<Element>): void {
      if (state.readOnly) return;
      if (!validElement(action.payload)) return;
      acceptElements(state, changedElements(state.elements, action.payload));
    },
    elementDeleted(state, action: PayloadAction<string>): void {
      if (state.readOnly) return;
      if (!state.elements.some((element): boolean => element.id === action.payload))
        return;
      try {
        acceptElements(state, deletedElements(state.elements, action.payload));
        state.commandError = '';
      } catch (error) {
        state.commandError = error instanceof Error ? error.message : 'Deletion failed.';
      }
    },
    furnitureAdded(state): void {
      if (state.readOnly) return;
      const id = nextElementId(state.elements, 'F');
      record(state);
      state.elements.push({
        id,
        ...(state.building ? { levelId: state.activeLevel } : {}),
        name: 'Sofa',
        kind: 'furniture',
        x: 2.5,
        y: 2.8,
        width: 2.73,
        depth: 0.93,
        rotation: 0,
        material: 'stone',
      });
    },
    catalogAssetPlaced(state, action: PayloadAction<string>): void {
      if (state.readOnly) return;
      const instance = assetInstance(action.payload, state.revision);
      if (!instance) return;
      const placed = { ...instance, id: nextElementId(state.elements, 'F') };
      acceptElements(state, [
        ...state.elements,
        state.building
          ? {
              ...placed,
              levelId: state.activeLevel,
              x: state.building.footprint.x + 1.5,
              y: state.building.footprint.y + 1.5,
            }
          : placed,
      ]);
    },
    editUndone(state): void {
      if (state.readOnly) return;
      const previous = state.past.pop();
      if (!previous) return;
      state.future.push(snapshot(state));
      restore(state, previous);
      state.revision += 1;
    },
    editRedone(state): void {
      if (state.readOnly) return;
      const next = state.future.pop();
      if (!next) return;
      state.past.push(snapshot(state));
      restore(state, next);
      state.revision += 1;
    },
  },
});
export function validElement(element: Element): boolean {
  return (
    element.name.trim().length > 0 &&
    element.name.length <= 120 &&
    [element.x, element.y, element.width, element.depth, element.rotation].every(
      Number.isFinite,
    ) &&
    element.width > 0 &&
    element.width <= dimensionLimit(element) &&
    element.depth > 0 &&
    element.depth <= dimensionLimit(element) &&
    Math.abs(element.x) <= 100 &&
    Math.abs(element.y) <= 100
  );
}
export const workspaceReducer = workspaceSlice.reducer;
export const {
  buildingCommandIssued,
  activeLevelChanged,
  spatialGestureCommitted,
  roomAdded,
  doorwayAdded,
  workspaceLoaded,
  workspacePolicyChanged,
  elementChanged,
  elementDeleted,
  furnitureAdded,
  catalogAssetPlaced,
  editUndone,
  editRedone,
} = workspaceSlice.actions;

function dimensionLimit(e: Element): number {
  return ['component', 'ramp'].includes(e.kind) ? 200 : 20;
}
