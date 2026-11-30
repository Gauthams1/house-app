import { elementSchema, buildingSchema } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from './workspace-data';
export interface WorkspaceSnapshot {
  elements: Element[];
  building?: Building | undefined;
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
export function snapshot(state: WorkspaceState): WorkspaceSnapshot {
  return {
    elements: state.elements.map((e): Element => elementSchema.parse(e)),
    ...(state.building ? { building: buildingSchema.parse(state.building) } : {}),
  };
}
export function record(state: WorkspaceState): void {
  state.past.push(snapshot(state));
  if (state.past.length > state.maxHistory) state.past.shift();
  state.future = [];
  state.revision += 1;
}
export function restore(state: WorkspaceState, value: WorkspaceSnapshot): void {
  state.elements = value.elements;
  state.building = value.building;
  if (!value.building?.levels.some((l): boolean => l.id === state.activeLevel))
    state.activeLevel = 'G';
  state.commandError = '';
}
