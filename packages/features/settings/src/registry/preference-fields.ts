import { assetCatalog } from '@house/editor-state';
import type { PreferenceField } from '../contracts/PreferenceField';
export type { PreferenceField } from '../contracts/PreferenceField';
export const preferenceFields: Record<string, PreferenceField[]> = {
  about: [{ key: 'updateFeed', label: 'HTTPS release manifest URL' }],
  general: [
    { key: 'developerMode', label: 'Developer mode' },
    { key: 'office', label: 'Office name' },
    { key: 'projectName', label: 'Current project name' },
    { key: 'author', label: 'Drawing author' },
  ],
  units: [
    { key: 'units', label: 'Length units', options: ['m', 'mm', 'ft'] },
    { key: 'precision', label: 'Decimal places', options: ['0', '1', '2', '3'] },
  ],
  appearance: [],
  connections: [],
  defaults: [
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
  ],
  drawings: [
    { key: 'sheet', label: 'Sheet size', options: ['A4', 'A3'] },
    { key: 'scale', label: 'Drawing scale', options: ['50', '100', '200'] },
    { key: 'lineWeight', label: 'Line weight (mm)' },
  ],
  files: [
    { key: 'autosave', label: 'Autosave session' },
    { key: 'recoveryCount', label: 'Recovery checkpoints retained' },
  ],
  keyboard: [
    { key: 'undoKey', label: 'Undo: Command / Ctrl +', options: ['z', 'u'] },
    { key: 'redoKey', label: 'Redo: Command / Ctrl +', options: ['y', 'r'] },
    { key: 'assetKey', label: 'Toggle assets: Command / Ctrl +', options: ['b', 'a'] },
  ],
  canvas: [
    { key: 'zoom', label: 'Default zoom (0.6–1.2)' },
    { key: 'showLabels', label: 'Show element labels' },
    { key: 'textureRepeat', label: 'Texture repeat (m)' },
  ],
  collaboration: [
    { key: 'role', label: 'Active local role', options: ['architect', 'reviewer'] },
  ],
  exchange: [
    { key: 'exportFormat', label: 'Export format', options: ['json', 'svg', 'csv'] },
  ],
  privacy: [
    {
      key: 'localRecovery',
      label: 'Keep local recovery data (off removes saved copies)',
    },
  ],
  performance: [
    { key: 'historyLimit', label: 'Undo snapshots retained' },
    { key: 'thumbnailMode', label: 'Thumbnail loading', options: ['lazy', 'eager'] },
  ],
  assets: [
    { key: 'showUnavailable', label: 'Show unavailable entries in Design library' },
  ],
};
