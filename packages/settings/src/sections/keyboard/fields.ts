import type { PreferenceField } from '../../contracts/PreferenceField';
export const fields: PreferenceField[] = [
  { key: 'undoKey', label: 'Undo: Command / Ctrl +', options: ['z', 'u'] },
  { key: 'redoKey', label: 'Redo: Command / Ctrl +', options: ['y', 'r'] },
  { key: 'assetKey', label: 'Toggle assets: Command / Ctrl +', options: ['b', 'a'] },
];
