import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Working file',
    hint: 'Open a validated House project or save a portable file.',
    action: 'files',
  },
  {
    title: 'Recovery policy',
    hint: 'Browser-profile recovery is separate from native project files.',
    keys: ['autosave', 'recoveryCount'],
  },
];
