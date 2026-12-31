import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { AssetRecord } from '@house/editor-state';
export interface SettingsProjectRef {
  id: string;
  name: string;
  /** Time of the last saved change, in milliseconds. */
  savedAt: number;
}
/** Drawings the app makes. Settings only places them. */
export interface SettingsDrawings {
  /** Home's own mark with its name. */
  mark: () => ReactNode;
  /** The open floor without names and sizes. */
  plan: () => ReactNode;
  /** The open floor as the canvas opens it, at the chosen zoom. */
  canvas: () => ReactNode;
  /** The sheet as it is exported. */
  sheet: () => ReactNode;
  /** The title block of that sheet by itself. */
  titleBlock: () => ReactNode;
  /** Its paper and the scale it is really drawn at, and whether that is the chosen one. */
  sheetSize: () => ReactNode;
  sheetNote: () => ReactNode;
  /** The room that a new project starts with. */
  firstRoom: () => ReactNode;
  /** A library item from above; large ones stand on a grid of one metre. */
  item: (asset: AssetRecord, large?: boolean) => ReactNode;
}
/** Buttons that work on projects and files, with their own messages. */
export type SettingsControl =
  | 'new-project'
  | 'project-file'
  | 'earlier-version'
  | 'save-copy'
  | 'export-file'
  | 'export-drawing'
  | 'export-walls';
export interface SettingsServices {
  /** The version of Home, as its download is called. */
  version: string;
  draw: SettingsDrawings;
  control: (name: SettingsControl) => ReactNode;
  /** Shows content in the app bar, where messages stand on every page. */
  bar: (content: ReactNode) => ReactNode;
  storageError: () => string;
  /** Earlier versions of the open project, newest first. */
  checkpoints: () => string[];
  /** Earlier versions of all projects on this device. */
  storedVersions: () => { versions: number; projects: number };
  clearRecovery: () => void;
  /** Gives the name of the file when it is on the disk, and nothing without a place for it. */
  download: (name: string, content: BlobPart, type: string) => Promise<string>;
  projects: () => SettingsProjectRef[];
  subscribeProjects: (listener: () => void) => () => void;
  projectId: () => string;
}
export const SettingsServicesContext = createContext<SettingsServices | null>(null);
export function useSettingsServices(): SettingsServices {
  const services = useContext(SettingsServicesContext);
  if (!services) throw new Error('Settings requires app services');
  return services;
}
// useSyncExternalStore snapshot: a string is referentially stable, whereas
// `projects()` builds a new array on every call, which React treats as a change on
// every render (an endless update loop that white-screened Settings → Connections).
export function activeProjectName(
  services: Pick<SettingsServices, 'projects' | 'projectId'>,
): string | undefined {
  const id = services.projectId();
  return services.projects().find((p) => p.id === id)?.name;
}
