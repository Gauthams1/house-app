import { referenceVilla, defaultBuilding, projectFileSchema } from '@house/project-model';
import type { Preferences, ProjectFile } from '@house/project-model';
import { newProject } from '@house/editor-state';
import { hendersonResidence } from '@house/example-projects';
import { exampleProjects } from './example-projects';
/** A project cannot have a longer name than this. */
export const longestName = projectFileSchema.shape.name.maxLength ?? 0;
export function startingProject(
  name: string,
  kind: string,
  preferences: Preferences,
): ProjectFile {
  if (kind === 'reference-villa') return referenceVilla(name);
  if (kind === 'henderson-residence') return hendersonResidence(name);
  if (kind === 'blank')
    return projectFileSchema.parse({
      version: 1,
      name,
      elements: [],
      building: defaultBuilding(),
    });
  if (kind === 'defaults') return residentialStarter(name, preferences);
  const template = exampleProjects.find((p): boolean => p.name === kind);
  if (!template) throw new Error('Starting model is unavailable.');
  return projectFileSchema.parse({ ...structuredClone(template), name });
}
function residentialStarter(name: string, preferences: Preferences): ProjectFile {
  const file = newProject(name, preferences);
  const building = defaultBuilding();
  building.footprint.width = Math.max(building.footprint.width, preferences.defaultWidth);
  building.footprint.depth = Math.max(building.footprint.depth, preferences.defaultDepth);
  building.plot.width = building.footprint.width + 4;
  building.plot.depth = building.footprint.depth + 4;
  return projectFileSchema.parse({
    ...file,
    building,
    elements: file.elements.map((e) => ({ ...e, x: 2, y: 2, levelId: 'G' })),
  });
}
