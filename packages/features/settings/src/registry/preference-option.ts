import { assetCatalog } from '@house/editor-state';
import type { PreferenceField } from './preference-fields';
type Labels = Record<string, string>;
const labels: Partial<Record<PreferenceField['key'], Labels>> = {
  units: { m: 'Metres (m)', mm: 'Millimetres (mm)', ft: 'Feet (ft)' },
  role: { architect: 'Architect', reviewer: 'Reviewer (view only)' },
  exportFormat: {
    json: 'Home project (JSON)',
    svg: 'Scaled drawing (SVG)',
    csv: 'Element schedule (CSV)',
  },
  thumbnailMode: { lazy: 'As you scroll', eager: 'All at once' },
  defaultFinish: { stone: 'Stone', timber: 'Timber' },
};
const shortcutKeys: PreferenceField['key'][] = ['undoKey', 'redoKey', 'assetKey'];
/** Text shown for a stored preference value; the stored value never changes. */
export function preferenceOption(key: PreferenceField['key'], value: string): string {
  if (key === 'scale') return `1:${value}`;
  if (shortcutKeys.includes(key)) return value.toUpperCase();
  const asset =
    key === 'defaultFinish' ? assetCatalog.find((a): boolean => a.id === value) : null;
  return asset?.name ?? labels[key]?.[value] ?? value;
}
