import { useMemo } from 'react';
import { usePreferences } from '@house/editor-react';
import type { Preferences, ProjectFile } from '@house/project-model';
import { startingProject } from '../projects/starting-project';
import { sizeLabel } from './project-facts';
export interface StartingModel {
  kind: string;
  name: string;
  text: string;
  /** Shown without its plot, because most of the house is under it. */
  lifted?: boolean;
  file: ProjectFile;
}
const models: Omit<StartingModel, 'file'>[] = [
  { kind: 'defaults', name: 'Starter house from your defaults', text: '' },
  {
    kind: 'reference-villa',
    name: 'Reference villa',
    text: '25-cent plot, basement + 2 floors.',
  },
  {
    kind: 'henderson-residence',
    name: 'Henderson Residence',
    text: 'Desert house, 2 floors.',
  },
  { kind: 'blank', name: 'Blank house', text: 'An empty ground floor.' },
  {
    kind: 'test mcp',
    name: '4-floor house with basement and cars',
    text: 'A garage under three floors.',
  },
  { kind: 'Two floor starter', name: '2-floor starter', text: 'One room on each floor.' },
  {
    kind: 'Basement connections',
    name: 'House with two basements',
    text: 'Four floors, one stair.',
    lifted: true,
  },
  { kind: 'Glass pavilion', name: 'Glass pavilion', text: 'A single room.' },
];
/** Everything a project can start from, as the project it makes. */
export function startingModels(preferences: Preferences): StartingModel[] {
  return models.map((model) => ({
    ...model,
    text: model.text || `One ${firstRoom(preferences)} room.`,
    file: startingProject(model.name, model.kind, preferences),
  }));
}
const firstRoom = ({ defaultWidth, defaultDepth, units }: Preferences): string =>
  sizeLabel(defaultWidth, defaultDepth, units);
export function useStartingModels(): StartingModel[] {
  const preferences = usePreferences();
  return useMemo(() => startingModels(preferences), [preferences]);
}
