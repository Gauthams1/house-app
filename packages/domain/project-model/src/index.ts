import { z } from 'zod';

export const roomSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  width: z.number().positive().max(1000),
  depth: z.number().positive().max(1000),
});
export type Room = z.infer<typeof roomSchema>;
export const starterRoom: Room = { id: 'R01', name: 'Living', width: 5, depth: 4 };

export function roomArea(room: Room): number {
  return room.width * room.depth;
}

export {
  assetCatalog,
  assetCategoryName,
  isPlaceable,
  modelHeight,
  modelHeights,
  shortAssetName,
} from '@house/asset-catalog';
export type { AssetRecord } from '@house/asset-catalog';
export {
  assetCategories,
  assetOrigin,
  findAssets,
  isOffline,
} from '@house/asset-catalog';
export type { AssetQuery, FoundAssets } from '@house/asset-catalog';

export * from './preferences';
export * from './project-file';

export { newProject } from './new-project';

export * from './element-schema';
export * from './spatial-geometry';
export * from './element-names';
export * from './element-icon';
export * from './element-label';
export * from './room-contents';
export * from './element-placement';
export * from './opening-intervals';
export * from './spatial-validation';
export * from './spatial-edits';
export * from './wall-parts';
export * from './spatial-warnings';
export * from './access-graph';
export * from './door-swing';
export * from './door-placement';

export * from './building/building-schema';
export * from './building/building-validation';
export * from './building/building-commands';
export * from './building/building-placement';
export * from './building/building-room';
export * from './building/building-spaces';
export * from './physical-walls';
export * from './building/building-command-schema';
export * from './building/building-issues';
export * from './building/issue-catalog';
export * from './building/placement-bounds';
export * from './metrics/building-metrics';
export * from './wall-quantities';
export { nextElementId } from './building/building-initialize';
export * from './polygon-clip';
export * from './circulation-openings';
export * from './circulation-clearance';

export * from './architecture-schema';
export * from './reference-villa';
export * from './architecture-placement';

export * from './render-settings';

export * from './relationships/schema';
export * from './relationships/geometry';
export * from './relationships/evaluate';
export * from './relationships/commands';
export * from './relationships/query';

export * from './topology/geometry';
export * from './topology/migrate';
export * from './topology/validation';

export * from './topology/parts';
export * from './app-command-schema';

export * from './project-binary';
