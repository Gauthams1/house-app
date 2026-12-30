import { assetCatalog, shortAssetName } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import type { PreferenceKey } from './preference-fields';
type Labels = Record<string, string>;
const labels: Partial<Record<PreferenceKey, Labels>> = {
  units: { m: 'Metres', mm: 'Millimetres', ft: 'Feet' },
  role: { architect: 'Architect', reviewer: 'Reviewer (view only)' },
  exportFormat: {
    json: 'Project file (JSON)',
    svg: 'Drawing (SVG)',
    csv: 'Element schedule (CSV)',
  },
  thumbnailMode: { lazy: 'As you scroll', eager: 'All at once' },
  defaultFinish: { stone: 'Stone', timber: 'Timber' },
};
const shortcutKeys: PreferenceKey[] = ['undoKey', 'redoKey', 'assetKey'];
/** Text shown for a stored preference value; the stored value never changes. */
export function preferenceOption(key: PreferenceKey, value: string): string {
  if (key === 'scale') return `1:${value}`;
  if (shortcutKeys.includes(key)) return value.toUpperCase();
  const asset =
    key === 'defaultFinish' ? assetCatalog.find((a): boolean => a.id === value) : null;
  if (asset) return shortAssetName(asset.name);
  return labels[key]?.[value] ?? value;
}
/** Paper size and scale, as they stand on every drawing: A3 · 1:100. */
export function sheetText({ sheet, scale }: Preferences): string {
  return `${sheet} · 1:${scale}`;
}
