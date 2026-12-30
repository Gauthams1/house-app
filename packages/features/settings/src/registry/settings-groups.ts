import type { IconName } from '@house/ui';
export interface SettingsSection {
  id: string;
  title: string;
  icon: IconName;
}
export interface SettingsGroup {
  title: string;
  sections: SettingsSection[];
  /** Listed only while developer mode is on. */
  developer?: boolean;
}
const settingsGroups: SettingsGroup[] = [
  {
    title: 'Office',
    sections: [
      { id: 'general', title: 'General', icon: 'settings' },
      { id: 'appearance', title: 'Appearance', icon: 'sun' },
      { id: 'assets', title: 'Library', icon: 'library' },
      { id: 'connections', title: 'Connections', icon: 'assistant' },
    ],
  },
  {
    title: 'Project',
    sections: [
      { id: 'units', title: 'Units & precision', icon: 'ruler' },
      { id: 'defaults', title: 'Project defaults', icon: 'room' },
      { id: 'drawings', title: 'Drawing standards', icon: 'sheet' },
      { id: 'files', title: 'Files & recovery', icon: 'folder' },
    ],
  },
  {
    title: 'Workspace',
    sections: [
      { id: 'keyboard', title: 'Keyboard shortcuts', icon: 'keyboard' },
      { id: 'canvas', title: 'Canvas', icon: 'plan' },
      { id: 'collaboration', title: 'Collaboration', icon: 'people' },
      { id: 'exchange', title: 'Export', icon: 'export' },
    ],
  },
  {
    title: 'System',
    sections: [
      { id: 'privacy', title: 'Privacy', icon: 'shield' },
      { id: 'performance', title: 'Performance', icon: 'gauge' },
      { id: 'about', title: 'About & updates', icon: 'info' },
    ],
  },
  {
    title: 'Developer',
    developer: true,
    sections: [
      { id: 'developer-tickets', title: 'Tickets', icon: 'issues' },
      { id: 'developer-components', title: 'UI components', icon: 'group' },
    ],
  },
];
export function visibleSettingsGroups(developerMode: boolean): SettingsGroup[] {
  return settingsGroups.filter((group): boolean => developerMode || !group.developer);
}
export function visibleSettingsSections(developerMode: boolean): SettingsSection[] {
  return visibleSettingsGroups(developerMode).flatMap((group) => group.sections);
}
export const settingsSections = visibleSettingsSections(false);
/** The page to show: a page that is hidden or unknown falls back to General. */
export function visibleSettingsTab(tab: string, developerMode: boolean): string {
  return visibleSettingsSections(developerMode).some((s) => s.id === tab)
    ? tab
    : 'general';
}
export function sectionTitle(id: string): string {
  return visibleSettingsSections(true).find((s) => s.id === id)?.title ?? '';
}
