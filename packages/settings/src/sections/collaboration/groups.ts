import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  { title: 'Active role', hint: 'Reviewer mode blocks model edits.', keys: ['role'] },
  {
    title: 'Office roster & review',
    hint: 'Local roles and notes. Online sharing is not enabled.',
    action: 'collaboration',
  },
];
