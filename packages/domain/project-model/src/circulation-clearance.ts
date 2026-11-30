import type { ProjectFile } from './project-file';
import type { ModelElement } from './element-schema';
import { containsPoint, worldPoint } from './spatial-geometry';
import { circulationMetrics } from './building/building-placement';
import { openingLevel, inCirculationOpening } from './circulation-openings';
export function circulationClearance(
  e: ModelElement,
  file: ProjectFile,
): number | undefined {
  const source =
    file.building?.levels.find((l): boolean => l.id === e.circulation?.from)?.elevation ??
    0;
  const rise = circulationMetrics(e, file).rise;
  const heights = Array.from({ length: 21 }, (_, n): number[] =>
    overhead(
      {
        point: worldPoint(e, { x: e.width / 2, y: (e.depth * n) / 20 }),
        elevation: source + (rise * n) / 20,
      },
      file,
    ),
  ).flat();
  return heights.length ? Math.min(...heights) : undefined;
}
function overhead(
  sample: { point: { x: number; y: number }; elevation: number },
  file: ProjectFile,
): number[] {
  const rooms = file.elements.filter(
    (r): boolean => r.kind === 'room' && containsPoint(r, sample.point),
  );
  return rooms.flatMap((room): number[] => {
    const floor = file.building?.levels.find(
      (l): boolean => l.id === room.levelId,
    )?.elevation;
    if (floor === undefined || floor <= sample.elevation + 1e-6) return [];
    const cut = file.elements.some(
      (v): boolean =>
        openingLevel(v, file.building) === room.levelId &&
        inCirculationOpening(v, sample.point),
    );
    return cut ? [] : [floor - 0.15 - sample.elevation];
  });
}
export function landingSupported(e: ModelElement, file: ProjectFile): boolean {
  const end = worldPoint(e, {
    x: e.width / 2,
    y: e.depth + (e.circulation?.landing ?? 0) / 2,
  });
  return file.elements.some(
    (r): boolean =>
      (r.kind === 'room' || (e.kind === 'ramp' && r.architecture?.type === 'apron')) &&
      r.levelId === e.circulation?.to &&
      containsPoint(r, end),
  );
}
