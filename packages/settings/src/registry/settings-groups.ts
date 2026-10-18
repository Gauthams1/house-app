import type { SettingsGroup } from '../contracts/SettingsGroup';
export type { SettingsGroup } from '../contracts/SettingsGroup';
import { groups as general } from '../sections/general/groups';
import { groups as appearance } from '../sections/appearance/groups';
import { groups as assets } from '../sections/assets/groups';
import { groups as connections } from '../sections/connections/groups';
import { groups as units } from '../sections/units/groups';
import { groups as defaults } from '../sections/defaults/groups';
import { groups as drawings } from '../sections/drawings/groups';
import { groups as files } from '../sections/files/groups';
import { groups as keyboard } from '../sections/keyboard/groups';
import { groups as canvas } from '../sections/canvas/groups';
import { groups as collaboration } from '../sections/collaboration/groups';
import { groups as exchange } from '../sections/exchange/groups';
import { groups as privacy } from '../sections/privacy/groups';
import { groups as performance } from '../sections/performance/groups';
import { groups as about } from '../sections/about/groups';
export const settingsNavigation = [
  { title: 'Office', ids: ['general', 'appearance', 'assets', 'connections'] },
  { title: 'Project', ids: ['units', 'defaults', 'drawings', 'files'] },
  { title: 'Workspace', ids: ['keyboard', 'canvas', 'collaboration', 'exchange'] },
  { title: 'System', ids: ['privacy', 'performance', 'about'] },
];
export const settingsGroups: Record<string, SettingsGroup[]> = {
  general,
  appearance,
  assets,
  connections,
  units,
  defaults,
  drawings,
  files,
  keyboard,
  canvas,
  collaboration,
  exchange,
  privacy,
  performance,
  about,
};
