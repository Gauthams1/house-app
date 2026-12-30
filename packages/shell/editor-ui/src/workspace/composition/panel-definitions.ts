import type { PanelDefinition } from '@house/panel-system';
export const panelDefinitions: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left', initiallyOpen: true },
  { id: 'build', title: 'Build', icon: 'build', side: 'left' },
  { id: 'assets', title: 'Assets', icon: 'library', side: 'left' },
  { id: 'views', title: 'Views', icon: 'three', side: 'left' },
  {
    id: 'properties',
    title: 'Properties',
    icon: 'selection',
    side: 'right',
    initiallyOpen: true,
  },
  { id: 'inspect', title: 'Inspect', icon: 'review', side: 'right' },
  { id: 'assistant', title: 'Assistant', icon: 'assistant', side: 'right' },
];
