import { defaultBuilding } from './building-schema';
import type { ProjectFile } from '../project-file';
import type { ModelElement } from '../element-schema';
export function initializeBuilding(file: ProjectFile): ProjectFile {
  if (file.building) return file;
  return {
    ...file,
    building: defaultBuilding(),
    elements: file.elements.map((e): ModelElement => ({
      ...e,
      x: e.x + 2,
      y: e.y + 2,
      levelId: 'G',
    })),
  };
}
export function newBuilding(
  name: string,
  counts: { upper: number; basements: number },
): ProjectFile {
  if (
    ![counts.upper, counts.basements].every(
      (n): boolean => Number.isInteger(n) && n >= 0 && n <= 20,
    )
  )
    throw new Error('Use 0–20 whole floors.');
  const building = defaultBuilding();
  for (let n = 1; n <= counts.upper; n += 1)
    building.levels.push({
      id: `L${String(n)}`,
      name: `Floor ${String(n)}`,
      kind: 'upper',
      elevation: n * 3,
      height: 2.8,
    });
  for (let n = 1; n <= counts.basements; n += 1)
    building.levels.push({
      id: `B${String(n)}`,
      name: `Basement ${String(n)}`,
      kind: 'basement',
      elevation: -n * 3,
      height: 2.8,
    });
  return { version: 1, name, elements: [], building };
}
export function nextElementId(elements: ModelElement[], prefix: string): string {
  let n = 1;
  while (elements.some((e): boolean => e.id === `${prefix}${String(n)}`)) n += 1;
  return `${prefix}${String(n)}`;
}
