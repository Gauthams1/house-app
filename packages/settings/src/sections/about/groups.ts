import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'House',
    hint: 'Version, redacted diagnostics and optional publisher updates.',
    action: 'about',
  },
  {
    title: 'Publisher feed',
    hint: 'Use an HTTPS release manifest from your publisher.',
    keys: ['updateFeed'],
  },
];
