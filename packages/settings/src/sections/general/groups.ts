import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Practice identity',
    hint: 'Authorship for drawing title blocks.',
    keys: ['office', 'author'],
  },
  {
    title: 'Current project',
    hint: 'Rename the active project without changing its geometry.',
    keys: ['projectName'],
  },
];
