import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Catalog',
    hint: 'Preserved local finishes and measured furniture with source information.',
    preview: 'assets',
  },
  {
    title: 'Managed storage',
    hint: 'Source assets stay separate from project geometry.',
    keys: ['showUnavailable'],
  },
];
