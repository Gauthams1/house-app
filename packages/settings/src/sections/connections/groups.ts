import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Local assistant connection',
    hint: 'Off by default. Connect Claude Code, Codex or OpenCode; enable project edits explicitly.',
    action: 'connections',
  },
];
