import type { ElementKind, ModelElement } from './element-schema';
import { assetCategory } from './element-names';
import type { PartType } from './element-names';
type Sign =
  | PartType
  | 'building'
  | 'room'
  | 'door'
  | 'window'
  | 'stairs'
  | 'ramp'
  | 'void'
  | 'furniture'
  | 'kitchen'
  | 'bath'
  | 'vehicle'
  | 'decor'
  | 'services'
  | 'environment';
const kindSigns: Record<ElementKind, Sign> = {
  component: 'building',
  stair: 'stairs',
  void: 'void',
  room: 'room',
  door: 'door',
  furniture: 'furniture',
  window: 'window',
  ramp: 'ramp',
};
const categorySigns: Record<string, Sign> = {
  Vehicles: 'vehicle',
  Vegetation: 'planting',
  Lighting: 'light',
  Decor: 'decor',
  Services: 'services',
  'Kitchen/Bath': 'bath',
  'Site props': 'environment',
};
/** Items that look unlike the rest of their category. */
const assetSigns: Record<string, Sign> = {
  'KIT-001': 'kitchen',
  'KIT-002': 'kitchen',
  'SITE-001': 'solar',
};
/** The name of the icon that stands for an element, in lists and beside links. */
export function elementIcon(e: ModelElement): Sign {
  if (e.kind === 'component') return e.architecture?.type ?? kindSigns.component;
  const own = assetSigns[e.assetId ?? ''] ?? categorySigns[assetCategory(e)];
  return own ?? kindSigns[e.kind];
}
