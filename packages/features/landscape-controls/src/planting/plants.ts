import { assetCatalog, isPlaceable, shortAssetName } from '@house/editor-state';
import type { AssetRecord } from '@house/editor-state';
import { nextElementId } from '@house/project-model';
import type { Building, ModelElement, SingleBuildingCommand } from '@house/project-model';
import type { Point } from '../scatter/scatter';

/** One batch holds at most 100 commands and each plant takes two (place, then move). */
export const MAX_BATCH_PLANTS = 50;

/** Plants of the library that can stand in the garden. */
export const species: AssetRecord[] = assetCatalog.filter(
  (asset): boolean => asset.category === 'Vegetation' && isPlaceable(asset),
);

/** Plants live outdoors, so they go on the ground floor, whatever floor you work on. */
export function groundLevelId({ levels }: Building): string {
  return levels.find((level): boolean => level.kind === 'ground')?.id ?? 'G';
}

/**
 * The `asset` command appends the plant at a fixed spot with the next free `F` id, so the
 * following `element` edit can name it up front and move it to its real position.
 */
export function placeCommands(
  existing: ModelElement[],
  asset: AssetRecord,
  levelId: string,
  points: Point[],
): SingleBuildingCommand[] {
  const made: ModelElement[] = [];
  const commands: SingleBuildingCommand[] = [];
  for (const point of points.slice(0, MAX_BATCH_PLANTS)) {
    const id = nextElementId([...existing, ...made], 'F');
    const plant: ModelElement = {
      id,
      name: shortAssetName(asset.name),
      kind: 'furniture',
      levelId,
      ...point,
      width: asset.width,
      depth: asset.depth,
      rotation: 0,
      material: 'stone',
      assetId: asset.id,
    };
    made.push(plant);
    commands.push({ type: 'asset', assetId: asset.id, levelId });
    commands.push({ type: 'element', element: plant });
  }
  return commands;
}
