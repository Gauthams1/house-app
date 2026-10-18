import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Dimensions & quantities',
    hint: 'Display units change; geometry remains stored in metres.',
    keys: ['units', 'precision'],
    preview: 'units',
  },
];
