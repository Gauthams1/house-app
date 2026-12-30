import { roomBounds } from '@house/project-model';
import type { Element } from '@house/editor-state';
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
