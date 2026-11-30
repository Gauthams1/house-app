import type { ProjectFile } from './project-file';
import type { BuildingLevel } from './building/building-schema';
export function editLevel(file: ProjectFile, { level }: { level: BuildingLevel }): void {
  const building = file.building;
  if (!building) return;
  building.levels = building.levels.map((l) => (l.id === level.id ? level : l));
}
export function uniqueLevelId(file: ProjectFile, prefix: string): string {
  let n = 1;
  while (file.building?.levels.some((l): boolean => l.id === `${prefix}${String(n)}`))
    n += 1;
  return `${prefix}${String(n)}`;
}

export function addLevel(
  file: ProjectFile,
  { kind }: { kind: 'basement' | 'upper' },
): void {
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
