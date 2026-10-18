import type { PreferenceField } from '../contracts/PreferenceField';
export type { PreferenceField } from '../contracts/PreferenceField';
import { fields as about } from '../sections/about/fields';
import { fields as general } from '../sections/general/fields';
import { fields as units } from '../sections/units/fields';
import { fields as defaults } from '../sections/defaults/fields';
import { fields as drawings } from '../sections/drawings/fields';
import { fields as files } from '../sections/files/fields';
import { fields as keyboard } from '../sections/keyboard/fields';
import { fields as canvas } from '../sections/canvas/fields';
import { fields as collaboration } from '../sections/collaboration/fields';
import { fields as exchange } from '../sections/exchange/fields';
import { fields as privacy } from '../sections/privacy/fields';
import { fields as performance } from '../sections/performance/fields';
import { fields as assets } from '../sections/assets/fields';
export const preferenceFields: Record<string, PreferenceField[]> = {
  about,
  general,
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
  assets,
};
