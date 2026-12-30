import { modelHeight } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { CUT_HEIGHT } from './wall-runs';
/** Height an object stands at in 3D: its own, else that of its model. */
export function objectHeight(e: Element): number {
  return e.height ?? modelHeight(e.assetId, e.width) ?? 0.8;
}
/** Height that is left indoors: nothing above the cut is there. */
export function shownHeight(e: Element): number {
  return Math.min(objectHeight(e), CUT_HEIGHT);
}
