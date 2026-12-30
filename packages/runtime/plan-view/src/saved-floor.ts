import { objectBox } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { planBounds } from './plan-bounds';
import { layerOf } from './shapes/plan-layer';
import type { PlanLayer } from './shapes/plan-layer';
type Elements = ProjectFile['elements'];
/** The house alone: garden, boundary and roof lines would be cut off by the frame. */
export function savedFloor(file: ProjectFile): Elements {
  const floor = file.elements.filter(
    (e): boolean => !file.building || (e.levelId ?? 'G') === 'G',
  );
  if (!floor.some((e): boolean => e.kind === 'room')) return floor;
  const { minX, minY, width, depth } = planBounds(floor);
  return floor.filter((e): boolean => {
    const box = objectBox(e);
    const across = box.right > minX && box.x < minX + width;
    const along = box.bottom > minY && box.y < minY + depth;
    return across && along && !outside.includes(layerOf(e));
  });
}
const outside: PlanLayer[] = ['ground', 'planting', 'overhead'];
