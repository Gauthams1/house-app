import type { Element } from '@house/editor-state';
import type { IconName } from '@house/ui';
const componentIcons: Partial<Record<string, IconName>> = {
  wall: 'wall',
  slab: 'slab',
  gate: 'gate',
  path: 'path',
  lawn: 'landscape',
  planting: 'landscape',
  light: 'light',
  roof: 'building',
  boundary: 'wall',
};
export function elementIcon(element: Element): IconName {
  if (element.kind === 'component')
    return componentIcons[element.architecture?.type ?? ''] ?? 'building';
  if (element.kind === 'stair') return 'stair';
  if (element.kind === 'void') return 'floor';
  if (element.assetId?.startsWith('CAR-')) return 'car';
  return element.kind;
}
