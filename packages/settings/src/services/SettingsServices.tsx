import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
export interface SettingsProjectRef {
  id: string;
  name: string;
}
export interface SettingsServices {
  action: (section: string) => ReactNode;
  preview: (kind: string) => ReactNode;
  storageError: () => string;
  checkpoints: () => string[];
  clearRecovery: () => void;
  download: (name: string, content: BlobPart, type: string) => void;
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
export function activeProjectName(services: SettingsServices): string | undefined {
  const id = services.projectId();
  return services.projects().find((p) => p.id === id)?.name;
}
