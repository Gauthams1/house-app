import { assetCatalog } from '@house/editor-state';
import type { PreferenceField } from '../../contracts/PreferenceField';
export const fields: PreferenceField[] = [
  { key: 'defaultWidth', label: 'New room width (m)' },
  { key: 'defaultDepth', label: 'New room depth (m)' },
  {
    key: 'defaultFinish',
    label: 'First-room finish',
    options: [
      'stone',
      'timber',
      ...assetCatalog
        .filter((asset): boolean => Boolean(asset.texture))
        .map((asset): string => asset.id),
    ],
  },
];
