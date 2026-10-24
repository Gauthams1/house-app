import type { ProjectFile } from './project-file';
import type { BuildingCommand } from './building/building-commands';
import { copyLevel, removeLevel } from './level-copy';
export function levelCommand(file: ProjectFile, command: BuildingCommand): void {
  const building = file.building;
  if (!building) return;
  switch (command.type) {
    case 'level-add':
      addLevel(file, command.kind);
      break;
    case 'level-edit':
      building.levels = building.levels.map((l) =>
        l.id === command.level.id ? command.level : l,
      );
      break;
    case 'level-copy':
      copyLevel(file, command.id);
      break;
    case 'level-delete':
      removeLevel(file, command);
      break;
    default:
      throw new Error('Unsupported building command.');
  }
}
export function uniqueLevelId(file: ProjectFile, prefix: string): string {
  let n = 1;
  while (file.building?.levels.some((l): boolean => l.id === `${prefix}${String(n)}`))
    n += 1;
  return `${prefix}${String(n)}`;
}

function addLevel(file: ProjectFile, kind: 'basement' | 'upper'): void {
  const building = file.building;
  if (!building) return;
  const direction = kind === 'basement' ? -1 : 1;
  const elevations = building.levels.map((l): number => l.elevation);
  const edge = direction < 0 ? Math.min(...elevations) : Math.max(...elevations);
  const id = uniqueLevelId(file, direction < 0 ? 'B' : 'L');
  building.levels.push({
    id,
    name: `${kind} ${id}`,
    kind,
    elevation: edge + direction * 3,
    height: 2.8,
  });
}
