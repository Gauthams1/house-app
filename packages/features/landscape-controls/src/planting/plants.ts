import { assetCatalog, nextElementId } from '@house/project-model';
import type {
  AssetRecord,
  ModelElement,
  SingleBuildingCommand,
} from '@house/project-model';
import type { Point } from '../scatter/scatter';

/** One batch holds at most 100 commands and each plant takes two (place, then move). */
export const MAX_BATCH_PLANTS = 50;

/** Catalog species a plant can be chosen from. */
export const species: AssetRecord[] = assetCatalog.filter(
  (asset): boolean => asset.category === 'Vegetation' && !!asset.model,
);

export function speciesOf(element: ModelElement): AssetRecord | undefined {
  return species.find((asset): boolean => asset.id === element.assetId);
}

/** Placed plants: furniture elements whose asset is a Vegetation catalog entry. */
export function plantsIn(elements: ModelElement[]): ModelElement[] {
  return elements.filter(
    (element): boolean => element.kind === 'furniture' && !!speciesOf(element),
  );
}

export function plantName(asset: AssetRecord): string {
  return asset.name.split(' · ')[0] ?? asset.name;
}

/** Plants live outdoors, so they go on the ground level, never the active upper floor. */
export function groundLevelId(levels: { id: string; kind: string }[]): string {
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
      name: plantName(asset),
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

export function moveCommand(
  plant: ModelElement,
  to: Partial<Point>,
): SingleBuildingCommand {
  return { type: 'element', element: { ...plant, ...to } };
}

export function removeCommand(plant: ModelElement): SingleBuildingCommand {
  return { type: 'delete-element', id: plant.id };
}
