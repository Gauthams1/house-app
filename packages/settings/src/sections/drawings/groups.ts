import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Sheet & linework',
    hint: 'Scaled schematic drawings for design review.',
    keys: ['sheet', 'scale', 'lineWeight'],
    preview: 'drawings',
  },
  {
    title: 'Export a drawing',
    hint: 'Choose SVG for a white paper sheet.',
    action: 'drawings',
  },
];
