import type { Preferences } from './preferences';
import { projectFileSchema } from './project-file';
import type { ProjectFile } from './project-file';
export function newProject(name: string, p: Preferences): ProjectFile {
  return projectFileSchema.parse({
    version: 1,
    name,
    elements: [
      {
        id: 'R01',
        name: 'Living',
        kind: 'room',
        x: 0,
        y: 0,
        width: p.defaultWidth,
        depth: p.defaultDepth,
        rotation: 0,
        material: p.defaultFinish,
      },
    ],
  });
}
