import { assetCategory, roomOf } from '@house/editor-state';
import type { Element, ElementKind, PartType } from '@house/editor-state';
/** A room with what is in it, or a group of elements that belong to no room. */
export interface Branch {
  key: string;
  name: string;
  room?: Element;
  items: Element[];
}
const groups = [
  'Structure',
  'Overhead',
  'Site',
  'Planting',
  'Vehicles',
  'Furniture',
] as const;
type Group = (typeof groups)[number];
const partGroups: Record<PartType, Group> = {
  wall: 'Structure',
  slab: 'Structure',
  column: 'Structure',
  railing: 'Structure',
  roof: 'Overhead',
  canopy: 'Overhead',
  balcony: 'Overhead',
  parapet: 'Overhead',
  screen: 'Overhead',
  solar: 'Overhead',
  boundary: 'Site',
  gate: 'Site',
  path: 'Site',
  lawn: 'Site',
  light: 'Site',
  apron: 'Site',
  retaining: 'Site',
  planting: 'Planting',
};
const assetGroups: Record<string, Group> = {
  Vehicles: 'Vehicles',
  Vegetation: 'Planting',
  'Site props': 'Site',
  Lighting: 'Site',
  Services: 'Site',
};
/** Where an element is listed when no room holds it. */
export function groupOf(e: Element): Group {
  if (e.architecture) return partGroups[e.architecture.type];
  if (e.kind !== 'furniture') return e.kind === 'component' ? 'Site' : 'Structure';
  return assetGroups[assetCategory(e)] ?? 'Furniture';
}
/** In a room: doors, windows, then ways to other floors, then what stands in it. */
const order: Partial<Record<ElementKind, number>> = {
  door: 0,
  window: 1,
  stair: 2,
  ramp: 2,
  void: 3,
};
const place = (e: Element): number => order[e.kind] ?? 4;

/** The rooms of a floor in drawing order, each with its contents, then the groups. */
export function branches(elements: Element[]): Branch[] {
  const rooms = elements.filter((e): boolean => e.kind === 'room');
  const contents = new Map<string, Element[]>();
  for (const e of elements) {
    if (e.kind === 'room') continue;
    const key = roomOf(e, rooms)?.id ?? `#${groupOf(e)}`;
    const items = contents.get(key);
    if (items) items.push(e);
    else contents.set(key, [e]);
  }
  const itemsOf = (key: string): Element[] =>
    (contents.get(key) ?? []).sort((a, b): number => place(a) - place(b));
  return [
    ...rooms.map((room): Branch => ({
      key: room.id,
      name: room.name,
      room,
      items: itemsOf(room.id),
    })),
    ...groups
      .map((name): Branch => ({ key: `#${name}`, name, items: itemsOf(`#${name}`) }))
      .filter((group): boolean => group.items.length > 0),
  ];
}
