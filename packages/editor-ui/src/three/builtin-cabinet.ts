import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { furniturePart } from './furniture-parts';
export function builtinCabinet(group: Group, e: Element): void {
  const w = e.width,
    d = e.depth,
    h = e.height ?? 0.9;
  furniturePart(group, [w - 0.1, 0.1, d - 0.08], [0, 0.06, 0], 'metal');
  furniturePart(group, [w, h - 0.14, d], [0, h / 2, 0], 'timber');
  furniturePart(group, [w + 0.04, 0.05, d + 0.04], [0, h - 0.025, 0], 'stone');
  for (let i = 0; i < 3; i += 1) cabinetFront(group, [w, h, d], i);
  if (e.assetId === 'BUILTIN-VANITY') basin(group, w, h);
}
function cabinetFront(group: Group, size: [number, number, number], i: number): void {
  const [w, h, d] = size,
    x = -w / 2 + (w * (i + 0.5)) / 3;
  furniturePart(
    group,
    [w / 3 - 0.015, h - 0.23, 0.035],
    [x, h / 2, d / 2 + 0.018],
    'timber',
  );
  furniturePart(group, [0.18, 0.018, 0.035], [x, h * 0.78, d / 2 + 0.05], 'metal');
}
function basin(group: Group, w: number, h: number): void {
  furniturePart(group, [w * 0.6, 0.035, 0.38], [0, h + 0.018, 0], '#dad6cc');
  furniturePart(group, [w * 0.6, 0.09, 0.035], [0, h + 0.06, -0.175], '#f4f1e8');
  furniturePart(group, [w * 0.6, 0.09, 0.035], [0, h + 0.06, 0.175], '#f4f1e8');
  for (const x of [-w * 0.3, w * 0.3])
    furniturePart(group, [0.035, 0.09, 0.35], [x, h + 0.06, 0], '#f4f1e8');
  furniturePart(group, [0.025, 0.23, 0.025], [0, h + 0.11, -0.22], 'metal');
  furniturePart(group, [0.025, 0.025, 0.15], [0, h + 0.22, -0.16], 'metal');
}
