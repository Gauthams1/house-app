import type { IconName } from '@house/ui';
import type { FileAction } from './file-session';
export const fileMenuItems: {
  action: FileAction;
  label: string;
  icon: IconName;
  shortcut: string;
}[] = [
  { action: 'open', label: 'Open project…', icon: 'open', shortcut: '⌘O' },
  { action: 'save', label: 'Save', icon: 'save', shortcut: '⌘S' },
  { action: 'saveAs', label: 'Save as…', icon: 'save-as', shortcut: '⇧⌘S' },
  { action: 'import', label: 'Import project…', icon: 'import', shortcut: '' },
  { action: 'export', label: 'Export copy…', icon: 'export', shortcut: '' },
];
