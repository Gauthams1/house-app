import type { Building } from '@house/project-model';
/** The floor below and the floor above another one. Stairs and ramps join neighbours. */
export function floorsBeside(building: Building, id: string): Building['levels'] {
  const order = [...building.levels].sort((a, b) => a.elevation - b.elevation);
  const at = order.findIndex((level): boolean => level.id === id);
  return at < 0 ? [] : order.filter((_, i) => Math.abs(i - at) === 1);
}
