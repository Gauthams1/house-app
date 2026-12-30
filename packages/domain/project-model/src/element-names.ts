import { assetCatalog } from '@house/asset-catalog';
import type { ElementKind, ModelElement } from './element-schema';
export type PartType = NonNullable<ModelElement['architecture']>['type'];
/** Building parts, in the words people read. */
export const partNames: Record<PartType, string> = {
  wall: 'Wall',
  roof: 'Roof',
  slab: 'Slab',
  canopy: 'Canopy',
  balcony: 'Balcony',
  column: 'Column',
  parapet: 'Parapet',
  railing: 'Railing',
  screen: 'Screen',
  solar: 'Solar panels',
  boundary: 'Boundary wall',
  gate: 'Gate',
  path: 'Path',
  lawn: 'Lawn',
  planting: 'Planting',
  light: 'Light',
  apron: 'Apron',
  retaining: 'Retaining wall',
};
const kindNames: Record<ElementKind, string> = {
  room: 'Room',
  door: 'Door',
  window: 'Window',
  furniture: 'Furniture',
  stair: 'Stair',
  ramp: 'Ramp',
  void: 'Floor void',
  component: 'Element',
};
const categories = new Map(assetCatalog.map((a): [string, string] => [a.id, a.category]));
/** Library category of a placed object; empty for what is drawn by hand. */
export function assetCategory(e: ModelElement): string {
  return categories.get(e.assetId ?? '') ?? '';
}
/** What kind of thing this is, as one word: Door, Room, Planting, Vehicle. */
export function kindName(e: ModelElement): string {
  const category = assetCategory(e);
  if (e.architecture?.type === 'planting' || category === 'Vegetation') return 'Planting';
  return category === 'Vehicles' ? 'Vehicle' : kindNames[e.kind];
}
