import type { PanelDefinition } from '@house/panel-system';
export const panelDefinitions: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left', initiallyOpen: true },
  { id: 'build', title: 'Build', icon: 'build', side: 'left' },
  { id: 'assets', title: 'Library', icon: 'library', side: 'left' },
  {
    id: 'properties',
    title: 'Selection',
    icon: 'selection',
    side: 'right',
    initiallyOpen: true,
  },
  { id: 'issues', title: 'Issues', icon: 'issues', side: 'right' },
  { id: 'assistant', title: 'Assistant', icon: 'assistant', side: 'right' },
];
