import type { Element, ElementKind } from '@house/editor-state';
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
type IconResolver = (element: Element) => IconName;

function carOr(icon: IconName): IconResolver {
  return (element): IconName => (element.assetId?.startsWith('CAR-') ? 'car' : icon);
}

const iconByKind: Record<ElementKind, IconResolver> = {
  component: (element): IconName =>
    componentIcons[element.architecture?.type ?? ''] ?? 'building',
  stair: (): IconName => 'stair',
  void: (): IconName => 'floor',
  room: carOr('room'),
  door: carOr('door'),
  furniture: carOr('furniture'),
  window: carOr('window'),
  ramp: carOr('ramp'),
};

export function elementIcon(element: Element): IconName {
  return iconByKind[element.kind](element);
}
