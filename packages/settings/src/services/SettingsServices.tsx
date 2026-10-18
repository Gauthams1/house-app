import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
export interface SettingsServices {
  action: (section: string) => ReactNode;
  preview: (kind: string) => ReactNode;
  storageError: () => string;
}
export const SettingsServicesContext = createContext<SettingsServices | null>(null);
export function useSettingsServices(): SettingsServices {
  const services = useContext(SettingsServicesContext);
  if (!services) throw new Error('Settings requires app services');
  return services;
}
