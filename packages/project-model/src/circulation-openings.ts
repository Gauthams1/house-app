import type { Building } from './building/building-schema';
import type { ModelElement } from './element-schema';
import { localPoint } from './spatial-geometry';
export function openingLevel(e: ModelElement, building?: Building): string | undefined {
  const c = e.circulation;
  if (!c) return undefined;
  const from = building?.levels.find((l): boolean => l.id === c.from);
  const to = building?.levels.find((l): boolean => l.id === c.to);
  return from && to && from.elevation > to.elevation ? c.from : c.to;
}
export function inCirculationOpening(
  e: ModelElement,
  point: { x: number; y: number },
): boolean {
  const p = localPoint(e, point);
  return (
    p.x >= 0 &&
    p.x <= e.width &&
    p.y >= 0 &&
    p.y <= e.depth + (e.circulation?.landing ?? 0)
  );
}
