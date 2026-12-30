import { measureText } from '@house/editor-react';
import type { Preferences } from '@house/editor-state';
import type { Building, BuildingLevel } from '@house/project-model';
/** Floors that a stair or ramp from this one can lead to: the next one up comes first. */
export function linkedFloors(
  building: Building | undefined,
  from: string,
): BuildingLevel[] {
  const floors = [...(building?.levels ?? [])].sort((a, b) => a.elevation - b.elevation);
  const at = floors.findIndex((l) => l.id === from);
  if (at < 0) return [];
  return [floors[at + 1], floors[at - 1]].filter((l) => l !== undefined);
}
/** A floor by its name and how high it lies: "First · +3.45 m". */
export function floorText(
  { name, elevation }: BuildingLevel,
  preferences: Preferences,
): string {
  const sign = elevation > 0 ? '+' : '';
  return `${name} · ${sign}${measureText(elevation, preferences.units, preferences)}`;
}
