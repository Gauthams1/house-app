import { settingsSections } from './settings-data';
import type { SettingsSection } from './settings-data';
export const developerSections: SettingsSection[] = [
  {
    id: 'developer-tickets',
    title: 'Tickets',
    description:
      'The House backlog, acceptance scenarios and your local verification notes.',
  },
  {
    id: 'developer-components',
    title: 'UI Components',
    description:
      'Explore the shared building blocks used by House. Try each example in isolation.',
  },
];
export function visibleSettingsSections(developerMode: boolean): SettingsSection[] {
  return developerMode ? [...settingsSections, ...developerSections] : settingsSections;
}
export function visibleSettingsTab(tab: string, developerMode: boolean): string {
  return visibleSettingsSections(developerMode).some((s) => s.id === tab)
    ? tab
    : 'general';
}
