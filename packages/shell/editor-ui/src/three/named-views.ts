import type { BuildingView } from '@house/scene';
export interface NamedView {
  id: BuildingView;
  name: string;
}
/** In the order of the keys 1 to 8. */
export const namedViews: NamedView[] = [
  { id: 'exterior', name: 'Exterior' },
  { id: 'cutaway', name: 'Cutaway' },
  { id: 'interior', name: 'Floor interior' },
  { id: 'section', name: 'North–south section' },
  { id: 'site', name: 'Site and landscape' },
  { id: 'stacked', name: 'Whole house' },
  { id: 'active', name: 'Current floor' },
  { id: 'roof', name: 'Roof and solar' },
];
export function viewName(view: BuildingView): string {
  return namedViews.find(({ id }) => id === view)?.name ?? '';
}
