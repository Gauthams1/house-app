import type { PayloadAction } from '@reduxjs/toolkit';
import {
  projectFileSchema,
  changedElements,
  newDoor,
  newBuildingRoom,
} from '@house/project-model';
import type { Element } from './workspace-data';
import type { WorkspaceState } from './workspace-types';
import { record } from './workspace-types';
export function acceptElements(state: WorkspaceState, elements: Element[]): void {
  const result = projectFileSchema.safeParse({
    version: 1,
    name: 'Working project',
    building: state.building,
    elements,
  });
  const before = projectFileSchema.safeParse({
    version: 1,
    name: 'Working project',
    building: state.building,
    elements: state.elements,
  });
  if (
    !result.success ||
    (before.success &&
      JSON.stringify(before.data.elements) === JSON.stringify(result.data.elements))
  )
    return;
  record(state);
  state.elements = result.data.elements;
}
export const spatialReducers = {
  spatialGestureCommitted(
    state: WorkspaceState,
    action: PayloadAction<{ revision: number; element: Element }>,
  ): void {
    if (state.readOnly || action.payload.revision !== state.revision) return;
    acceptElements(state, changedElements(state.elements, action.payload.element));
  },
  roomAdded(state: WorkspaceState): void {
    if (state.readOnly) return;
    if (state.building) {
      addBuildingRoom(state);
      return;
    }
    const id = uniqueId(state.elements, 'R');
    const x = Math.min(
      80,
      Math.max(
        0,
        ...state.elements
          .filter((e): boolean => e.kind === 'room')
          .map((e): number => e.x + e.width),
      ) + 1,
    );
    const room: Element = {
      id,
      name: 'New room',
      kind: 'room',
      x,
      y: 0,
      width: 4,
      depth: 4,
      rotation: 0,
      material: 'stone',
      height: 2.8,
    };
    const door = newDoor(room, uniqueId(state.elements, 'D'), state.elements);
    if (!door) return;
    acceptElements(state, [...state.elements, room, door]);
  },
  doorwayAdded(state: WorkspaceState, action: PayloadAction<string>): void {
    if (state.readOnly) return;
    const room = state.elements.find(
      (e): boolean => e.id === action.payload && e.kind === 'room',
    );
    if (!room) return;
    const door = newDoor(room, uniqueId(state.elements, 'D'), state.elements);
    if (door)
      acceptElements(state, [
        ...state.elements,
        { ...door, ...(state.building ? { levelId: room.levelId ?? 'G' } : {}) },
      ]);
  },
};
/** Files without a building number their elements with two digits: R01, D01. */
export function uniqueId(elements: Element[], prefix: string): string {
  let number = 1;
  while (
    elements.some((e): boolean => e.id === `${prefix}${String(number).padStart(2, '0')}`)
  )
    number += 1;
  return `${prefix}${String(number).padStart(2, '0')}`;
}

function addBuildingRoom(state: WorkspaceState): void {
  if (!state.building) return;
  try {
    acceptElements(state, [
      ...state.elements,
      newBuildingRoom(state.building, state.elements, state.activeLevel),
    ]);
    state.commandError = '';
  } catch (error) {
    state.commandError =
      error instanceof Error ? error.message : 'Room placement failed.';
  }
}
