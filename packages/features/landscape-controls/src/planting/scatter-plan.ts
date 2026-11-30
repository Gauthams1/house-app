import type { AssetRecord, Building, ModelElement } from '@house/project-model';
import { scatterPoints } from '../scatter/scatter';
import type { Point, Rect } from '../scatter/scatter';
import { MAX_BATCH_PLANTS, plantsIn } from './plants';

export interface ScatterSettings {
  /** `plot` fills the whole plot; `area` fills the rectangle below. */
  mode: 'plot' | 'area';
  count: number;
  spacing: number;
  seed: number;
  area: Rect;
}

export const defaultScatter: ScatterSettings = {
  mode: 'plot',
  count: 12,
  spacing: 2,
  seed: 1,
  area: { x: 0, y: 0, width: 8, depth: 6 },
};

function footprintRect(building: Building): Rect {
  const { x, y, width, depth } = building.footprint;
  return { x, y, width, depth };
}

/** Points for one scatter; the building footprint and existing plants are always kept clear. */
export function planScatter(
  building: Building,
  elements: ModelElement[],
  asset: AssetRecord,
  settings: ScatterSettings,
): Point[] {
  const { plot } = building;
  const whole = { x: 0, y: 0, width: plot.width, depth: plot.depth };
  return scatterPoints({
    area: settings.mode === 'plot' ? whole : settings.area,
    plot,
    exclude: [footprintRect(building)],
    existing: plantsIn(elements).map((p): Point => ({ x: p.x, y: p.y })),
    count: Math.min(Math.max(Math.floor(settings.count), 0), MAX_BATCH_PLANTS),
    seed: settings.seed,
    spacing: settings.spacing,
    half: { x: asset.width / 2, y: asset.depth / 2 },
  });
}
