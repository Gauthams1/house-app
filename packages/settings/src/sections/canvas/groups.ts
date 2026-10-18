import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Drawing workspace',
    hint: 'Grid, labels and default zoom support precise selection.',
    keys: ['zoom', 'showLabels', 'textureRepeat'],
    preview: 'canvas',
  },
];
