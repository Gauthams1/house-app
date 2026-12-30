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
/** Drawing units per model unit after the plan is fitted to its frame. */
export function planScale(bounds: PlanBounds, zoom: number): number {
  return zoom * Math.min(1, 12 / bounds.width, 8 / bounds.depth);
}
export function planTransform(
  bounds: PlanBounds,
  zoom: number,
  pan: Pan = { x: 0, y: 0 },
): string {
  const scale = planScale(bounds, zoom);
  return `translate(${String(400 - (bounds.minX + bounds.width / 2) * 50 * scale + pan.x)} ${String(290 - (bounds.minY + bounds.depth / 2) * 50 * scale + pan.y)}) scale(${String(scale)})`;
}
