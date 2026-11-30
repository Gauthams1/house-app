import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { furniturePart } from './furniture-parts';
export function builtinBed(group: Group, e: Element): void {
  const w = e.width,
    d = e.depth,
    h = e.height ?? 0.6;
  furniturePart(group, [w, 0.18, d], [0, 0.16, 0], 'timber');
  furniturePart(group, [w, 0.85, 0.12], [0, 0.49, -d / 2 + 0.06], 'timber');
  furniturePart(group, [w - 0.12, h * 0.45, d - 0.12], [0, h * 0.66, 0], '#e6dfcf');
  furniturePart(group, [w - 0.08, 0.12, d * 0.68], [0, h * 0.92, d * 0.13], '#c4b9a4');
  furniturePart(group, [w - 0.06, 0.05, d * 0.2], [0, h * 1.04, d * 0.31], '#8a9a8e');
  for (const x of [-w * 0.24, w * 0.24])
    furniturePart(group, [w * 0.4, 0.14, d * 0.22], [x, h * 0.99, -d * 0.3], '#f4eee2');
}
