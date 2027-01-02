import type { Element, PartType } from '@house/editor-state';
import type { Naming } from './naming';
export function element(
  id: string,
  kind: Element['kind'],
  more: Partial<Element> = {},
): Element {
  return {
    id,
    name: id,
    kind,
    x: 0,
    y: 0,
    width: 1,
    depth: 1,
    rotation: 0,
    material: 'stone',
    ...more,
  };
}
export function room(id: string, name: string, x: number): Element {
  return element(id, 'room', { name, x, width: 4, depth: 3 });
}
export function door(id: string, roomId: string, destinationId?: string): Element {
  return element(id, 'door', {
    opening: {
      roomId,
      ...(destinationId ? { destinationId } : {}),
      wall: 'east',
      offset: 1,
      height: 2.1,
      hinge: 'left',
      swing: 'in',
    },
  });
}
export function part(id: string, type: PartType): Element {
  return element(id, 'component', {
    architecture: { type, offset: 0, anchor: 'building' },
  });
}
export function namingOf(elements: Element[]): Naming {
  return {
    nameOf: (id) => elements.find((e): boolean => e.id === id)?.name,
    floorOf: (id) => (id === 'G' ? 'Ground' : id),
    areaOf: (r) => `${(r.width * r.depth).toFixed(1)} m²`,
    floor: 'L1',
  };
}
/** Two rooms side by side with a bit of everything in and around them. */
export const house: Element[] = [
  room('K', 'Kitchen', 0),
  room('L', 'Living room', 4),
  element('S1', 'furniture', { name: 'Sofa', x: 5, y: 1 }),
  element('S2', 'furniture', { name: 'Chair', x: 1, y: 1, roomId: 'L' }),
  element('ST', 'stair', { name: 'Up', x: 1, y: 1 }),
  door('D1', 'K', 'L'),
  door('D2', 'L'),
  element('W1', 'window', {
    name: 'Kitchen window',
    opening: {
      roomId: 'K',
      wall: 'north',
      offset: 1,
      height: 1.2,
      hinge: 'left',
      swing: 'in',
    },
  }),
  part('A1', 'roof'),
  part('A2', 'column'),
  part('A3', 'planting'),
  element('V1', 'furniture', { name: 'Car', x: 20, assetId: 'CAR-glc' }),
  element('B1', 'furniture', { name: 'Bench', x: 30 }),
];
