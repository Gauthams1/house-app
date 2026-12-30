import type { PanelDefinition } from '../contracts/panels';
/** Three panels in either tray, as in the workspace. */
export const panels: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left' },
  { id: 'build', title: 'Build', icon: 'build', side: 'left' },
  { id: 'assets', title: 'Library', icon: 'library', side: 'left' },
  { id: 'properties', title: 'Selection', icon: 'selection', side: 'right' },
  { id: 'issues', title: 'Issues', icon: 'issues', side: 'right' },
  { id: 'assistant', title: 'Assistant', icon: 'assistant', side: 'right' },
];
