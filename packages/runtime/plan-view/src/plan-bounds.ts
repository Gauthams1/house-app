import { roomBounds } from '@house/project-model';
import type { Element, RootState } from '@house/editor-state';
export interface PlanBounds {
  minX: number;
  minY: number;
  width: number;
  depth: number;
}
export interface Pan {
  x: number;
  y: number;
}
export function planBounds(elements: Element[]): PlanBounds {
  const rooms = elements.filter((item): boolean => item.kind === 'room');
  if (!rooms.length) return { minX: 0, minY: 0, width: 1, depth: 1 };
  const corners = rooms.map(roomBounds);
  const minX = Math.min(...corners.map((b): number => b.x));
  const minY = Math.min(...corners.map((b): number => b.y));
  const width = Math.max(...corners.map((b): number => b.right)) - minX;
  const depth = Math.max(...corners.map((b): number => b.bottom)) - minY;
  return { minX, minY, width, depth };
}
type Floor = Pick<RootState['workspace'], 'elements' | 'building' | 'activeLevel'>;
/** What a floor shows at first: its rooms, or the ground that its first room can stand on. */
export function floorFrame({ elements, building, activeLevel }: Floor): PlanBounds {
  if (elements.some((e): boolean => e.kind === 'room')) return planBounds(elements);
  if (!building) return { minX: 0, minY: 0, width: 12, depth: 8 };
  const { plot, footprint, levels } = building;
  const ground = levels.find((l): boolean => l.id === activeLevel)?.kind === 'ground';
  const { x, y, width, depth } = ground ? { x: 0, y: 0, ...plot } : footprint;
  return { minX: x, minY: y, width, depth };
}
