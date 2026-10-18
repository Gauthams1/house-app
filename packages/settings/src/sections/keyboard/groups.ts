import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Canvas shortcuts',
    hint: 'Command on macOS; Control on other platforms. Shortcuts stay inactive while typing.',
    keys: ['undoKey', 'redoKey', 'assetKey'],
  },
];
