import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'First room',
    hint: 'These defaults apply to new projects. Existing rooms are unchanged.',
    keys: ['defaultWidth', 'defaultDepth', 'defaultFinish'],
  },
  {
    title: 'Start a project',
    hint: 'Preserve a backup before replacing the active project.',
    action: 'defaults',
  },
];
