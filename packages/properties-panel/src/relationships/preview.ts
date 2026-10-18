import { applyBuildingCommand } from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
export interface RelationshipPreview {
  revision: number;
  command: BuildingCommand;
  changes: string[];
  error: string;
}
export function previewRelationship(
  file: ProjectFile,
  command: BuildingCommand,
  revision: number,
): RelationshipPreview {
  try {
    const next = applyBuildingCommand(file, command);
    return {
      revision,
      command,
      error: '',
      changes: next.elements
        .filter((e, i) => JSON.stringify(e) !== JSON.stringify(file.elements[i]))
        .map((e) => e.id),
    };
  } catch (error) {
    return {
      revision,
      command,
      changes: [],
      error: error instanceof Error ? error.message : 'Invalid relationship.',
    };
  }
}
export function commandFromForm(form: HTMLFormElement, id: string): BuildingCommand {
  const data = new FormData(form);
  return {
    type: 'attach',
    id,
    hostId: formText(data, 'hostId'),
    frame: data.get('frame') === 'top' ? 'top' : 'origin',
    ...(data.get('keepWorld')
      ? {}
      : {
          local: {
            x: Number(data.get('x')),
            y: Number(data.get('y')),
            z: Number(data.get('z')),
            rotation: Number(data.get('rotation')),
          },
        }),
  };
}

function formText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}
