import type { PreferenceField } from '../../contracts/PreferenceField';
export const fields: PreferenceField[] = [
  { key: 'sheet', label: 'Sheet size', options: ['A4', 'A3'] },
  { key: 'scale', label: 'Drawing scale', options: ['50', '100', '200'] },
  { key: 'lineWeight', label: 'Line weight (mm)' },
];
