import type { PreferenceField } from '../../contracts/PreferenceField';
export const fields: PreferenceField[] = [
  { key: 'historyLimit', label: 'Undo snapshots retained' },
  { key: 'thumbnailMode', label: 'Thumbnail loading', options: ['lazy', 'eager'] },
];
