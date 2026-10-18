import type { PanelDefinition } from '@house/panel-system';
export const panelDefinitions: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left', initiallyOpen: true },
  { id: 'build', title: 'Build', icon: 'build', side: 'left' },
  { id: 'assets', title: 'Assets', icon: 'assets', side: 'left' },
  { id: 'views', title: 'Views', icon: 'views', side: 'left' },
  {
    id: 'properties',
    title: 'Properties',
    icon: 'properties',
    side: 'right',
    initiallyOpen: true,
  },
  { id: 'inspect', title: 'Inspect', icon: 'inspect', side: 'right' },
  { id: 'assistant', title: 'Assistant', icon: 'assistant', side: 'right' },
];
