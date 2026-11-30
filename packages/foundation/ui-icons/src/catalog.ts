import { reviewedIcons } from './reviewed';
import build from './assets/build.png';
import assistant from './assets/assistant.png';
import settings from './assets/settings.png';
import pin from './assets/pin.png';
import more from './assets/more.png';
import stairs from './assets/stairs.png';
import issues from './assets/issues.png';
import changes from './assets/changes.png';
import commands from './assets/commands.png';
import home from './assets/home.png';

export const iconAssets = {
  build,
  assistant,
  settings,
  pin,
  more,
  stairs,
  issues,
  changes,
  commands,
  home,
  ...reviewedIcons,
  model: reviewedIcons.hierarchy,
  assets: reviewedIcons.furniture,
  views: reviewedIcons.three,
  properties: reviewedIcons.inspect,
  inspect: reviewedIcons.search,
};
export type IconName = keyof typeof iconAssets;
