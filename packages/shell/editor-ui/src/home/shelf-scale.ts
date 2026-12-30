import { modelSize } from '@house/plan-view';
import type { ProjectFile } from '@house/project-model';
/** Air between two floors while a model is lifted, in metres. home/shelf.css uses it too. */
export const LIFT = 2;
/** A shelf of small houses still shows them small: never fewer metres than this. */
const LEAST = { width: 30, height: 20 };
/**
 * Metres the largest model on the shelf needs, with its floors lifted. All models share one
 * scale, so a small house looks small beside a large one.
 */
export function shelfSize(files: ProjectFile[]): { width: number; height: number } {
  return files
    .map(({ elements, building }) => modelSize(elements, building, { gap: LIFT }))
    .reduce(
      (most, size) => ({
        width: Math.max(most.width, size.width),
        height: Math.max(most.height, size.height),
      }),
      LEAST,
    );
}
