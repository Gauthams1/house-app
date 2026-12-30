import type { Element, ElementKind } from '@house/editor-state';
import type { IconName } from '@house/ui';
/** Asset id starts with; the first match wins, so single assets come before their family. */
const assetIcons: [string, IconName][] = [
  ['KIT-001', 'kitchen'],
  ['KIT-002', 'kitchen'],
  ['KIT-', 'bath'],
  ['CAR-', 'vehicle'],
  ['VEH-', 'vehicle'],
  ['LAND-', 'planting'],
  ['LGT-', 'light'],
  ['DEC-', 'decor'],
  ['SRV-', 'services'],
  ['SITE-001', 'solar'],
  ['SITE-', 'environment'],
];
const kindIcons: Record<ElementKind, IconName> = {
  component: 'building',
  stair: 'stairs',
  void: 'void',
  room: 'room',
  door: 'door',
  furniture: 'furniture',
  window: 'window',
  ramp: 'ramp',
};

export function elementIcon(element: Element): IconName {
  if (element.kind === 'component')
    return element.architecture?.type ?? kindIcons.component;
  const asset = assetIcons.find(([start]) => element.assetId?.startsWith(start));
  return asset?.[1] ?? kindIcons[element.kind];
}
