import type { Element } from '@house/editor-state';
import type { FurnitureParts, Triple } from './furniture-parts';
import { basin } from './vanity-basin';

export function builtinCabinet(parts: FurnitureParts, e: Element): void {
  const storage = e.assetId === 'BUILTIN-CABINET',
    turn = storage && e.depth > e.width;
  const w = turn ? e.depth : e.width,
    d = turn ? e.width : e.depth,
    h = e.height ?? 0.9;
  const count = Math.min(6, Math.max(1, Math.round(w / 0.6)));
  parts.box('recess', [w * 0.95, h * 0.1, d * 0.82], [0, h * 0.05, -d * 0.04]);
  parts.box('oak', [w * 0.985, h * 0.855, d * 0.86], [0, h * 0.5275, -d * 0.055]);
  parts.box(storage ? 'oak' : 'marble', [w, h * 0.045, d], [0, h * 0.9775, 0], 0.006);
  parts.box('recess', [w * 0.976, h * 0.846, d * 0.01], [0, h * 0.528, d * 0.375]);
  for (let i = 0; i < count; i++)
    front(
      parts,
      [(w * 0.98) / count, h, d],
      ((i - (count - 1) / 2) * w * 0.98) / count,
      storage,
    );
  if (e.assetId === 'BUILTIN-VANITY') basin(parts, [w, h, d]);
}

function front(
  parts: FurnitureParts,
  [w, h, d]: Triple,
  x: number,
  storage: boolean,
): void {
  const z = d * 0.4;
  if (storage) {
    parts.box('oak', [w * 0.99, h * 0.837, d * 0.04], [x, h * 0.528, z], 0.004);
    parts.box(
      'bronze',
      [w * 0.025, h * 0.28, d * 0.05],
      [x + w * 0.38, h * 0.5, d * 0.445],
      0.004,
    );
    return;
  }
  parts.box('oak', [w * 0.99, h * 0.592, d * 0.04], [x, h * 0.405, z], 0.005);
  parts.box('oak', [w * 0.99, h * 0.235, d * 0.04], [x, h * 0.829, z], 0.005);
  for (const y of [0.64, 0.83]) {
    parts.box('bronze', [w * 0.36, h * 0.016, d * 0.022], [x, h * y, d * 0.46], 0.005);
    for (const side of [-1, 1])
      parts.box(
        'bronze',
        [w * 0.02, h * 0.016, d * 0.036],
        [x + side * w * 0.14, h * y, d * 0.436],
      );
  }
}
