import type { Preferences } from '@house/editor-state';
export interface PreferenceField {
  key: Exclude<keyof Preferences, 'members' | 'reviews' | 'favorites' | 'render'>;
  label: string;
  options?: string[];
}
