import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Export format',
    hint: 'House JSON, scaled SVG, or an SI element schedule.',
    keys: ['exportFormat'],
    preview: 'exchange',
  },
  {
    title: 'Export current draft',
    hint: 'IFC and DWG remain future formats.',
    action: 'export',
  },
];
