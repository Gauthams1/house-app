import type { Element, Preferences } from '@house/editor-state';
import { createEditorStore } from '@house/editor-state';
import type { Building } from '@house/project-model';
const base = { name: '', y: 0, width: 1, depth: 1, rotation: 0, material: 'stone' };
/** An element with a size of 1 × 1 m at the origin, unless told otherwise. */
export function piece(
  id: string,
  kind: Element['kind'],
  more: Partial<Element> = {},
): Element {
  return { ...base, id, name: id, kind, x: 0, ...more };
}
interface Hung {
  id: string;
  roomId: string;
  wall: 'north' | 'east' | 'south' | 'west';
  offset: number;
  width?: number;
}
export function door({ id, width = 0.9, ...place }: Hung, more = {}): Element {
  const opening = { ...place, height: 2.1, hinge: 'left', swing: 'in', ...more } as const;
  return piece(id, 'door', { width, depth: 0.1, opening });
}
export function building(more: Partial<Building> = {}): Building {
  const level = { height: 2.8 };
  return {
    plot: { width: 20, depth: 30, front: 0, rear: 0, left: 0, right: 0, north: 0 },
    footprint: { x: 2, y: 2, width: 12, depth: 10, rotation: 0 },
    levels: [
      { ...level, id: 'L1', name: 'First', elevation: 3.45, kind: 'upper' },
      { ...level, id: 'G', name: 'Ground', elevation: 0, kind: 'ground' },
      { ...level, id: 'B1', name: 'Basement', elevation: -3.3, kind: 'basement' },
    ],
    ...more,
  };
}
export function preferences(more: Partial<Preferences> = {}): Preferences {
  return { ...createEditorStore().getState().preferences, ...more };
}
export const metres = (value: number): string => `${value.toFixed(2)} m`;
