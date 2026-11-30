import type { PreferenceField } from './PreferenceField';
export interface SettingsGroup {
  title: string;
  hint: string;
  keys?: PreferenceField['key'][];
  action?: string;
  preview?: string;
}
