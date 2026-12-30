import { assetCatalog } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
export type PreferenceKey = Exclude<
  keyof Preferences,
  'members' | 'reviews' | 'favorites' | 'render' | 'showUnavailable'
>;
export interface NumberLimits {
  min: number;
  max: number;
  /** What one press of an arrow key adds. Counts are whole numbers. */
  step: number;
}
export interface PreferenceField {
  key: PreferenceKey;
  label: string;
  /** `choice` shows all options side by side, `select` opens a list. */
  control: 'text' | 'number' | 'choice' | 'select' | 'check';
  options?: string[];
  limits?: NumberLimits;
  /** Longest text that is kept. */
  length?: number;
}
const finishes = assetCatalog
  .filter((asset): boolean => Boolean(asset.texture))
  .map((asset): string => asset.id);
/** Every preference stands on exactly one page. */
export const preferenceFields: Record<string, PreferenceField[]> = {
  general: [
    { key: 'office', label: 'Office name', control: 'text', length: 80 },
    { key: 'author', label: 'Drawn by', control: 'text', length: 80 },
    { key: 'projectName', label: 'Project name', control: 'text', length: 80 },
  ],
  units: [
    {
      key: 'units',
      label: 'Length units',
      control: 'choice',
      options: ['m', 'mm', 'ft'],
    },
    {
      key: 'precision',
      label: 'Decimal places',
      control: 'choice',
      options: ['0', '1', '2', '3'],
    },
  ],
  defaults: [
    {
      key: 'defaultWidth',
      label: 'Width (m)',
      control: 'number',
      limits: { min: 1, max: 20, step: 0.1 },
    },
    {
      key: 'defaultDepth',
      label: 'Depth (m)',
      control: 'number',
      limits: { min: 1, max: 20, step: 0.1 },
    },
    {
      key: 'defaultFinish',
      label: 'Floor finish',
      control: 'select',
      options: ['stone', 'timber', ...finishes],
    },
  ],
  drawings: [
    { key: 'sheet', label: 'Sheet size', control: 'choice', options: ['A4', 'A3'] },
    {
      key: 'scale',
      label: 'Drawing scale',
      control: 'choice',
      options: ['50', '100', '200'],
    },
    {
      key: 'lineWeight',
      label: 'Line weight (mm)',
      control: 'number',
      limits: { min: 0.1, max: 2, step: 0.05 },
    },
  ],
  files: [
    { key: 'autosave', label: 'Autosave', control: 'check' },
    {
      key: 'recoveryCount',
      label: 'Versions to keep per project',
      control: 'number',
      limits: { min: 1, max: 20, step: 1 },
    },
  ],
  keyboard: [
    { key: 'undoKey', label: 'Undo', control: 'select', options: ['z', 'u'] },
    { key: 'redoKey', label: 'Redo', control: 'select', options: ['y', 'r'] },
    {
      key: 'assetKey',
      label: 'Show or hide library',
      control: 'select',
      options: ['b', 'a'],
    },
  ],
  canvas: [
    {
      key: 'zoom',
      label: 'Default zoom (0.6–1.2)',
      control: 'number',
      limits: { min: 0.6, max: 1.2, step: 0.1 },
    },
    { key: 'showLabels', label: 'Show element names', control: 'check' },
    {
      key: 'textureRepeat',
      label: 'Texture repeat (m)',
      control: 'number',
      limits: { min: 0.1, max: 10, step: 0.1 },
    },
  ],
  collaboration: [
    {
      key: 'role',
      label: 'Access',
      control: 'choice',
      options: ['architect', 'reviewer'],
    },
  ],
  exchange: [
    {
      key: 'exportFormat',
      label: 'Format',
      control: 'select',
      options: ['json', 'svg', 'csv'],
    },
  ],
  privacy: [{ key: 'localRecovery', label: 'Keep earlier versions', control: 'check' }],
  performance: [
    {
      key: 'historyLimit',
      label: 'Undo steps to keep',
      control: 'number',
      limits: { min: 1, max: 100, step: 1 },
    },
    {
      key: 'thumbnailMode',
      label: 'Thumbnail loading',
      control: 'select',
      options: ['lazy', 'eager'],
    },
  ],
  about: [
    { key: 'updateFeed', label: 'Update address (https)', control: 'text' },
    { key: 'developerMode', label: 'Developer mode', control: 'check' },
  ],
};
const byKey = new Map(
  Object.values(preferenceFields)
    .flat()
    .map((field): [PreferenceKey, PreferenceField] => [field.key, field]),
);
export function preferenceField(key: PreferenceKey): PreferenceField {
  const field = byKey.get(key);
  if (!field) throw new Error(`No setting shows ${key}`);
  return field;
}
