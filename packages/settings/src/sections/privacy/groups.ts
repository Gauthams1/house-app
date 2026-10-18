import type { SettingsGroup } from '../../contracts/SettingsGroup';
export const groups: SettingsGroup[] = [
  {
    title: 'Local data',
    hint: 'Turning recovery off removes saved recovery copies. Download a file first.',
    keys: ['localRecovery'],
  },
  {
    title: 'Reset & access',
    hint: 'Reset preferences keeps the working model. Revoke assistant access independently.',
    action: 'privacy',
  },
];
