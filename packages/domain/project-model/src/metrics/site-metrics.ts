import type { Building } from '../building/building-schema';
import { footprintFits } from '../building/building-validation';
import { SQUARE_METRES_PER_CENT, area, ratio, round } from './metrics-basis';
export interface PlotMetrics {
  widthM: number;
  depthM: number;
  areaM2: number;
  areaCents: number;
  setbacksM: { front: number; rear: number; left: number; right: number };
  northDegrees: number;
  buildable: { x: number; y: number; widthM: number; depthM: number; areaM2: number };
}
export interface FootprintMetrics {
  x: number;
  y: number;
  widthM: number;
  depthM: number;
  areaM2: number;
  areaCents: number;
  rotationDegrees: number;
  insideBuildable: boolean;
}
export function plotMetrics(building: Building): PlotMetrics {
  const p = building.plot;
  const width = Math.max(0, p.width - p.left - p.right);
  const depth = Math.max(0, p.depth - p.front - p.rear);
  return {
    widthM: p.width,
    depthM: p.depth,
    areaM2: area(p.width * p.depth),
    areaCents: round((p.width * p.depth) / SQUARE_METRES_PER_CENT, 3),
    setbacksM: { front: p.front, rear: p.rear, left: p.left, right: p.right },
    northDegrees: p.north,
    buildable: {
      x: p.left,
      y: p.front,
      widthM: round(width, 3),
      depthM: round(depth, 3),
      areaM2: area(width * depth),
    },
  };
}
export function footprintMetrics(building: Building): FootprintMetrics {
  const f = building.footprint;
  return {
    x: f.x,
    y: f.y,
    widthM: f.width,
    depthM: f.depth,
    areaM2: area(f.width * f.depth),
    areaCents: round((f.width * f.depth) / SQUARE_METRES_PER_CENT, 3),
    rotationDegrees: f.rotation,
    insideBuildable: footprintFits(building),
  };
}
export function coverageRatio(building: Building): number {
  const plotArea = building.plot.width * building.plot.depth;
  return ratio((building.footprint.width * building.footprint.depth) / plotArea);
}
