import { projectFileSchema, changedElements } from '@house/project-model';
import type { Building } from '@house/project-model';
import { commandMessage, invalidElementReason } from '@house/editor-state';
import type { Element, LengthFormat } from '@house/editor-state';
/** Why the placement or topology rule rejects this element, for the edited object. */
export function placementReason(e: Element): string {
  if (e.wallBindings)
    return 'Edit the independent boundary walls to resize or move this space. All four boundaries must remain a valid rectangle.';
  if (e.architecture?.type === 'wall')
    return 'Move the wall perpendicular to its baseline. Keep all adjacent spaces positive and openings within the wall. Rotation and independent length changes require a topology operation.';
  if (e.kind === 'void')
    return 'The slab void must stay strictly inside its host room on the same floor. Dimensions must be finite and positive.';
  if (e.kind === 'component')
    return 'Use positive dimensions up to 200 m and keep the component inside the plot.';
  return 'Keep rooms inside the house footprint, openings on their walls and floor links valid.';
}
/** Empty when the edit is acceptable, otherwise one specific reason it was refused. */
export function elementEditReason(
  next: Element,
  elements: Element[],
  building: Building | undefined,
  format?: LengthFormat,
): string {
  const invalid = invalidElementReason(next, format);
  if (invalid) return invalid;
  try {
    const result = projectFileSchema.safeParse({
      version: 1,
      name: 'Edit',
      building,
      elements: changedElements(elements, next),
    });
    return result.success ? '' : placementReason(next);
  } catch (error) {
    return commandMessage(error, placementReason(next));
  }
}
