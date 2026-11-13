import {
  buildingIssueReport,
  coverageRatio,
  footprintMetrics,
  plotMetrics,
  roomAreaM2,
} from '@house/project-model';
import type { ModelElement, ProjectFile } from '@house/project-model';
import { page } from './mcp-read-schema';
import type { ReadArguments } from './mcp-read-schema';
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
/** One page of issues plus counts and the checks run / not run for the whole filter. */
export function issuesView(
  file: ProjectFile,
  args: ReadArguments,
  revision: number,
): object {
  const report = buildingIssueReport(file, args.levelId);
  const { items, total, nextCursor } = page(report.issues, args, revision) as {
    items: unknown[];
    total: number;
    nextCursor: string | null;
  };
  return {
    issues: items,
    total,
    nextCursor,
    counts: report.counts,
    checked: report.checked,
    notChecked: report.notChecked,
  };
}
