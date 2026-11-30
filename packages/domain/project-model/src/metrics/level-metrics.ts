import { roomCollisions } from '../building/building-spaces';
import type { BuildingLevel } from '../building/building-schema';
import type { ModelElement } from '../element-schema';
import { area } from './metrics-basis';
export interface LevelMetrics {
  id: string;
  name: string;
  kind: BuildingLevel['kind'];
  elevationM: number;
  heightM: number;
  topElevationM: number;
  roomCount: number;
  roomAreaM2: number;
  voidAreaM2: number;
  overlappingRoomPairs: number;
}
export interface FloorAreaSummary {
  aboveGroundGrossM2: number;
  basementM2: number;
  totalM2: number;
  aboveGroundLevels: number;
  basementLevels: number;
}
/** Modelled rectangle area (width x depth) in m2, rounded to 0.001 m2. */
export function roomAreaM2(e: ModelElement): number {
  return area(e.width * e.depth);
}
function sumArea(items: ModelElement[]): number {
  return items.reduce((sum, e): number => sum + e.width * e.depth, 0);
}
export function levelMetrics(
  levels: BuildingLevel[],
  elements: ModelElement[],
): LevelMetrics[] {
  return [...levels]
    .sort((a, b): number => a.elevation - b.elevation)
    .map((level): LevelMetrics => {
      const onLevel = elements.filter((e): boolean => (e.levelId ?? 'G') === level.id);
      const rooms = onLevel.filter((e): boolean => e.kind === 'room');
      return {
        id: level.id,
        name: level.name,
        kind: level.kind,
        elevationM: level.elevation,
        heightM: level.height,
        topElevationM: area(level.elevation + level.height),
        roomCount: rooms.length,
        roomAreaM2: area(sumArea(rooms)),
        voidAreaM2: area(sumArea(onLevel.filter((e): boolean => e.kind === 'void'))),
        overlappingRoomPairs: roomCollisions(rooms).length,
      };
    });
}
export function floorAreaSummary(levels: LevelMetrics[]): FloorAreaSummary {
  const basement = levels.filter((l): boolean => l.kind === 'basement');
  const above = levels.filter((l): boolean => l.kind !== 'basement');
  const sum = (rows: LevelMetrics[]): number =>
    area(rows.reduce((total, l): number => total + l.roomAreaM2, 0));
  return {
    aboveGroundGrossM2: sum(above),
    basementM2: sum(basement),
    totalM2: sum(levels),
    aboveGroundLevels: above.length,
    basementLevels: basement.length,
  };
}
