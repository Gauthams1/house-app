import type { AssetRecord } from '@house/editor-state';
import { isPlacedObject, objectBox, roomBounds } from '@house/project-model';
import type { Building, ModelElement } from '@house/project-model';
import { scatterPoints } from '../scatter/scatter';
import type { Point, Rect } from '../scatter/scatter';
import { MAX_BATCH_PLANTS, groundLevelId } from './plants';

export interface ScatterSettings {
  count: number;
  /** Free ground between two plants, in metres. */
  gap: number;
  /** The part of the plot to fill. Undefined fills all of it. */
  area?: Rect | undefined;
}

export const defaultScatter: ScatterSettings = { count: 8, gap: 0 };

/** Plants grow on a lawn, and under a roof or canopy there is ground as well. */
const over = ['lawn', 'canopy', 'roof', 'parapet', 'solar', 'light'];
/** Ground that stays free along the walls of the house, in metres. */
const BESIDE_HOUSE = 0.6;

/** The ground that is taken: the house, paths, walls, objects and other plants. */
export function takenGround(building: Building, elements: ModelElement[]): Rect[] {
  const ground = groundLevelId(building);
  const { x, y, width, depth } = building.footprint;
  const standing = elements.filter((e): boolean => {
    if ((e.levelId ?? 'G') !== ground) return false;
    if (isPlacedObject(e)) return true;
    return !!e.architecture && !over.includes(e.architecture.type);
  });
  return [
    {
      x: x - BESIDE_HOUSE,
      y: y - BESIDE_HOUSE,
      width: width + 2 * BESIDE_HOUSE,
      depth: depth + 2 * BESIDE_HOUSE,
    },
    ...standing.map((e): Rect => {
      const box = isPlacedObject(e) ? objectBox(e) : roomBounds(e);
      return { ...box, width: box.right - box.x, depth: box.bottom - box.y };
    }),
  ];
}

/** An element stands at most this far from the corner of the plot, in metres. */
const FARTHEST = 100;

/** Where the plants go. Fewer come back when there is no free ground for all of them. */
export function planScatter(
  building: Building,
  elements: ModelElement[],
  asset: AssetRecord,
  { count, gap, area }: ScatterSettings,
): Point[] {
  const width = Math.min(building.plot.width, FARTHEST);
  const depth = Math.min(building.plot.depth, FARTHEST);
  return scatterPoints({
    area: area ?? { x: 0, y: 0, width, depth },
    plot: { width, depth },
    exclude: takenGround(building, elements),
    existing: [],
    count: Math.min(count, MAX_BATCH_PLANTS),
    // Another arrangement every time, and the same one after an undo.
    seed: elements.length + 7,
    spacing: Math.max(asset.width, asset.depth) + gap,
    half: { x: asset.width / 2, y: asset.depth / 2 },
  });
}
