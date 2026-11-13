import type { ProjectFile } from '../project-file';
import { glazingMetrics } from './glazing-metrics';
import type { GlazingMetrics } from './glazing-metrics';
import { floorAreaSummary, levelMetrics } from './level-metrics';
import type { FloorAreaSummary, LevelMetrics } from './level-metrics';
import { metricsBasis, metricsNotEvaluated, ratio } from './metrics-basis';
import { coverageRatio, footprintMetrics, plotMetrics } from './site-metrics';
import type { FootprintMetrics, PlotMetrics } from './site-metrics';
export {
  SQUARE_METRES_PER_CENT,
  metricsBasis,
  metricsNotEvaluated,
} from './metrics-basis';
export { levelMetrics, roomAreaM2 } from './level-metrics';
export { coverageRatio, footprintMetrics, plotMetrics } from './site-metrics';
export type { FootprintMetrics, PlotMetrics } from './site-metrics';
export type { FloorAreaSummary, LevelMetrics } from './level-metrics';
export type { GlazingMetrics, LevelGlazing } from './glazing-metrics';
export interface BuildingMetrics {
  hasBuilding: boolean;
  plot: PlotMetrics | null;
  footprint: FootprintMetrics | null;
  coverageRatio: number | null;
  levels: LevelMetrics[];
  floorArea: FloorAreaSummary;
  grossAboveGroundToPlotRatio: number | null;
  glazing: GlazingMetrics;
  basis: string[];
  notEvaluated: string[];
}
/**
 * Derived, schematic quantities for the active project. Pure and read-only: it never
 * mutates the file, and every figure is explained by `basis`; `notEvaluated` lists the
 * disciplines this does not cover. Not a code, bylaw or design approval.
 */
export function buildingMetrics(file: ProjectFile): BuildingMetrics {
  const building = file.building;
  const levels = building ? levelMetrics(building.levels, file.elements) : [];
  const floorArea = floorAreaSummary(levels);
  const plot = building ? plotMetrics(building) : null;
  return {
    hasBuilding: !!building,
    plot,
    footprint: building ? footprintMetrics(building) : null,
    coverageRatio: building ? coverageRatio(building) : null,
    levels,
    floorArea,
    grossAboveGroundToPlotRatio: plot
      ? ratio(floorArea.aboveGroundGrossM2 / plot.areaM2)
      : null,
    glazing: glazingMetrics(file),
    basis: metricsBasis,
    notEvaluated: metricsNotEvaluated,
  };
}
