import { elementSchema, buildingSchema } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from './workspace-data';
export interface WorkspaceContents {
  elements: Element[];
  building?: Building | undefined;
}
export interface WorkspaceSnapshot extends WorkspaceContents {
  /** What the step that led here is called, when the difference alone can't tell. */
  step?: string | undefined;
}
export interface WorkspaceState extends WorkspaceSnapshot {
  past: WorkspaceSnapshot[];
  future: WorkspaceSnapshot[];
  revision: number;
  maxHistory: number;
  readOnly: boolean;
  activeLevel: string;
  commandError: string;
}
export function contents(state: WorkspaceContents): WorkspaceContents {
  return {
    elements: state.elements.map((e): Element => elementSchema.parse(e)),
    ...(state.building ? { building: buildingSchema.parse(state.building) } : {}),
  };
}
export function snapshot(state: WorkspaceState): WorkspaceSnapshot {
  return { ...contents(state), ...(state.step ? { step: state.step } : {}) };
}
/** Keeps the state as it is as one step, before a change is made to it. */
export function record(state: WorkspaceState): void {
  state.past.push(snapshot(state));
  if (state.past.length > state.maxHistory) state.past.shift();
  state.future = [];
  state.step = undefined;
  state.revision += 1;
}
export function restore(state: WorkspaceState, value: WorkspaceSnapshot): void {
  state.elements = value.elements;
  state.building = value.building;
  state.step = value.step;
  if (!value.building?.levels.some((l): boolean => l.id === state.activeLevel))
    state.activeLevel = 'G';
  state.commandError = '';
}
