import actions from './catalog/actions.json';
import inputs from './catalog/inputs.json';
import feedback from './catalog/feedback.json';
import navigation from './catalog/navigation.json';
import overlays from './catalog/overlays.json';
import layout from './catalog/layout.json';
export const componentCatalog = [
  ...actions,
  ...inputs,
  ...feedback,
  ...navigation,
  ...overlays,
  ...layout,
];
export type ComponentEntry = (typeof componentCatalog)[number];
export const componentGroups = [...new Set(componentCatalog.map((c) => c.group))];
