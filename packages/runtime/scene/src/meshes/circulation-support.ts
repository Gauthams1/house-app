import { rampKerbs } from './ramp-mesh';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { box } from './mesh-tools';
export function circulationSupport(group: Group, e: Element, rise: number): void {
  if (e.kind === 'ramp') {
    rampKerbs(group, e, rise);
    return;
  }
  const length = Math.hypot(e.depth, rise);
  // 4 mm wider than the treads: in one plane with their ends it would flicker.
  const support = box(
    [e.width + 0.008, 0.12, length],
    [e.width / 2, rise / 2 - 0.18, e.depth / 2],
    0x99968e,
  );
  support.rotation.x = -Math.atan2(rise, e.depth);
  group.add(support);
  for (const x of [0, e.width]) addGuard(group, e, { x, rise, length });
}
function addGuard(
  group: Group,
  e: Element,
  dimensions: { x: number; rise: number; length: number },
): void {
  const { x, rise, length } = dimensions;
  const rail = box([0.045, 0.045, length], [x, rise / 2 + 1, e.depth / 2], 0x5e6663);
  rail.rotation.x = -Math.atan2(rise, e.depth);
  group.add(rail);
  for (let n = 0; n <= 4; n += 1)
    group.add(
      box([0.04, 1, 0.04], [x, (rise * n) / 4 + 0.5, (e.depth * n) / 4], 0x5e6663),
    );
}
