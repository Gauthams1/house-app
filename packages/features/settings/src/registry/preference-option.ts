import { assetCatalog } from '@house/editor-state';
import type { PreferenceField } from './preference-fields';
export function preferenceOption(key: PreferenceField['key'], value: string): string {
  if (key === 'scale') return `1:${value}`;
  if (key === 'defaultFinish')
    return assetCatalog.find((asset): boolean => asset.id === value)?.name ?? value;
  return value;
}
