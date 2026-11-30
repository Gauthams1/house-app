export interface SettingsSection {
  id: string;
  title: string;
  description: string;
}
export const settingsSections: SettingsSection[] = [
  {
    id: 'general',
    title: 'General',
    description: 'Workspace identity and app information.',
  },
  {
    id: 'appearance',
    title: 'Appearance',
    description: 'Choose an appearance that works with your drawings.',
  },
  {
    id: 'assets',
    title: 'Assets',
    description: 'Manage the preserved project library.',
  },
  {
    id: 'connections',
    title: 'Connections',
    description: 'Connect assistants and external services under your control.',
  },
  {
    id: 'units',
    title: 'Units & precision',
    description: 'Keep dimensions and quantities consistent.',
  },
  {
    id: 'defaults',
    title: 'Project defaults',
    description: 'Establish consistent starting points for new projects.',
  },
  {
    id: 'drawings',
    title: 'Drawing standards',
    description: 'Define how your office communicates designs.',
  },
  {
    id: 'files',
    title: 'Files & recovery',
    description: 'Know what is saved and how work can be recovered.',
  },
  {
    id: 'keyboard',
    title: 'Keyboard shortcuts',
    description: 'Work quickly without leaving the canvas.',
  },
  {
    id: 'canvas',
    title: 'Canvas',
    description: 'Adjust the drawing workspace to suit your work.',
  },
  {
    id: 'collaboration',
    title: 'Collaboration',
    description: 'Coordinate office roles and project reviews.',
  },
  {
    id: 'exchange',
    title: 'Exchange',
    description: 'Exchange models, drawings and coordination data.',
  },
  {
    id: 'privacy',
    title: 'Privacy',
    description: 'Understand access to your projects and data.',
  },
  {
    id: 'performance',
    title: 'Performance',
    description: 'Keep large projects responsive.',
  },
  {
    id: 'about',
    title: 'About & updates',
    description: 'Build information and support.',
  },
];
