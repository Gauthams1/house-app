import { emptyPlotSize, modelSize } from '@house/plan-view';
import type { ProjectFile } from '@house/project-model';
/** Air between two floors while a model is lifted, in metres. home/shelf.css uses it too. */
export const LIFT = 2;
type Size = ReturnType<typeof modelSize>;
/**
 * Metres the largest model on the shelf needs, with its floors lifted. All models share one
 * scale, so a small house looks small beside a large one. The place for a new project
 * stands there too, so it always fits.
 */
export function shelfSize(files: ProjectFile[]): Size {
  return files.map(drawnSize).reduce(
    (most, size) => ({
      width: Math.max(most.width, size.width),
      height: Math.max(most.height, size.height),
    }),
    emptyPlotSize(),
  );
}
/** Before there is a room, <ProjectModel> draws the plot. */
function drawnSize({ elements, building }: ProjectFile): Size {
  return elements.some((e) => e.kind === 'room')
    ? modelSize(elements, building, { gap: LIFT })
    : emptyPlotSize(building?.plot);
}
