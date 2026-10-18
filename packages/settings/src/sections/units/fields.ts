import type { PreferenceField } from '../../contracts/PreferenceField';
export const fields: PreferenceField[] = [
  { key: 'units', label: 'Length units', options: ['m', 'mm', 'ft'] },
  { key: 'precision', label: 'Decimal places', options: ['0', '1', '2', '3'] },
];
