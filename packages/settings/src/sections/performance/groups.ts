import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'History & loading',
    hint: 'Bound history memory and load previews only as needed.',
    keys: ['historyLimit', 'thumbnailMode'],
  },
];
