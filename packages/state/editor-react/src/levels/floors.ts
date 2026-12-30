import type { RootState } from '@house/editor-state';
type Building = NonNullable<RootState['workspace']['building']>;
export type Floor = Building['levels'][number];
/** The floors from the lowest to the highest. */
export function sortedFloors(building: Pick<Building, 'levels'>): Floor[] {
  return [...building.levels].sort((a, b): number => a.elevation - b.elevation);
}
/** The floor so many steps above the given one, or below it. */
export function floorBeside(
  building: Pick<Building, 'levels'> | undefined,
  id: string,
  steps: number,
): Floor | undefined {
  if (!building) return undefined;
  const floors = sortedFloors(building);
  const at = floors.findIndex((floor): boolean => floor.id === id);
  return at < 0 ? undefined : floors[at + steps];
}
