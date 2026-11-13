import {
  coverageRatio,
  footprintMetrics,
  plotMetrics,
  roomAreaM2,
} from '@house/project-model';
import type { ModelElement, ProjectFile } from '@house/project-model';
/** Plot with derived area, buildable area and coverage; null before a building exists. */
export function plotView(file: ProjectFile): object | null {
  const b = file.building;
  if (!b) return null;
  const plot = plotMetrics(b);
  return {
    ...b.plot,
    areaM2: plot.areaM2,
    areaCents: plot.areaCents,
    buildable: plot.buildable,
    footprintAreaM2: footprintMetrics(b).areaM2,
    coverageRatio: coverageRatio(b),
  };
}
/** Room record plus its modelled area and the elevation of the level that holds it. */
export function roomView(room: ModelElement, file: ProjectFile): object {
  const level = file.building?.levels.find(
    (l): boolean => l.id === (room.levelId ?? 'G'),
  );
  return {
    ...room,
    areaM2: roomAreaM2(room),
    levelElevationM: level?.elevation ?? null,
  };
}
