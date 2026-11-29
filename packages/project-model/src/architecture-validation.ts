import type { ModelElement } from './element-schema';
import type { Building } from './building/building-schema';
import { traitsOf } from './element-schema';
import { localPoint, worldPoint } from './spatial-geometry';
export function validArchitecture(
  e: ModelElement,
  all: ModelElement[],
  b?: Building,
): boolean {
  if ((e.kind === 'component') !== !!e.architecture) return false;
  if (traitsOf(e).cappedFootprint && (e.width > 20 || e.depth > 20)) return false;
  if (e.kind === 'void') return validVoid(e, all);
  if (!e.architecture) return true;
  return (
    !!b &&
    corners(e).every(
      (p): boolean =>
        p.x >= -1e-6 &&
        p.y >= -1e-6 &&
        p.x <= b.plot.width + 1e-6 &&
        p.y <= b.plot.depth + 1e-6,
    )
  );
}
function corners(e: ModelElement): { x: number; y: number }[] {
  return [
    { x: 0, y: 0 },
    { x: e.width, y: 0 },
    { x: e.width, y: e.depth },
    { x: 0, y: e.depth },
  ].map((p) => worldPoint(e, p));
}
function validVoid(e: ModelElement, all: ModelElement[]): boolean {
  const host = all.find((r): boolean => r.id === e.roomId && r.kind === 'room');
  if (!host || host.levelId !== e.levelId || duplicateVoid(e, all)) return false;
  return corners(e).every((p): boolean => {
    const v = localPoint(host, p);
    return v.x > 0 && v.y > 0 && v.x < host.width && v.y < host.depth;
  });
}

function duplicateVoid(e: ModelElement, all: ModelElement[]): boolean {
  return all.some(
    (v): boolean => v.kind === 'void' && v.roomId === e.roomId && v.id !== e.id,
  );
}
