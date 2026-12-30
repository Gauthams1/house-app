import {
  changedElements,
  isPlacedObject,
  objectBox,
  plotOverflow,
  projectFileSchema,
  wallOpenings,
} from '@house/project-model';
import { commandMessage, invalidElementReason } from '@house/editor-state';
import type { Element, LengthFormat } from '@house/editor-state';
import type { Surroundings } from './footprint-ranges';
import { hostOf } from './measures';
/** The door or window that takes the same stretch of wall, in words. */
function neighbourInTheWay(
  e: Element,
  elements: Element[],
  format: LengthFormat,
): string | undefined {
  const host = hostOf(e, elements);
  const { opening } = e;
  if (!opening || !host) return undefined;
  const other = wallOpenings(host, opening.wall, elements).find(
    (o): boolean =>
      o.id !== e.id &&
      o.offset < opening.offset + e.width - 1e-6 &&
      opening.offset < o.offset + o.width - 1e-6,
  );
  const name = elements.find((item): boolean => item.id === other?.id)?.name;
  return (
    other &&
    name &&
    `“${name}” is in the way, at ${format(other.offset)} to ${format(other.offset + other.width)} along this wall.`
  );
}
/** The rule that an element breaks when the model refuses it. */
export function brokenRule(e: Element): string {
  if (e.wallBindings)
    return 'The walls of this room are elements of their own. Move a wall to change the room.';
  if (e.architecture?.type === 'wall')
    return 'With the wall there, a room, door or window beside it no longer fits.';
  if (e.opening)
    return 'It has to fit its wall and stay clear of other doors and windows.';
  if (e.kind === 'void') return 'A floor void has to stay inside its room.';
  if (e.circulation) return 'It has to stay inside the plot and lead to the next floor.';
  if (e.kind === 'room')
    return 'A room has to stay inside the house, and its doors and windows have to fit its walls.';
  return 'It has to stay inside the plot.';
}
/** What stands outside the plot already may stay there, but not go further. */
function leavesPlot(next: Element, { elements, building }: Surroundings): boolean {
  if (!building || !isPlacedObject(next)) return false;
  const [before, after] = [elements.find((e): boolean => e.id === next.id), next].map(
    (e): number => (e ? plotOverflow(objectBox(e), building.plot) : 0),
  );
  return (after ?? 0) > (before ?? 0) + 1e-6;
}
/** Empty when the model accepts the edit, otherwise one sentence that says why not. */
export function editRefusal(
  next: Element,
  around: Surroundings,
  format: LengthFormat,
): string {
  const { elements, building } = around;
  const invalid = invalidElementReason(next, format);
  if (invalid) return invalid;
  const rule = neighbourInTheWay(next, elements, format) ?? brokenRule(next);
  if (leavesPlot(next, around)) return rule;
  try {
    const edited = {
      version: 1,
      name: 'Edit',
      building,
      elements: changedElements(elements, next),
    };
    return projectFileSchema.safeParse(edited).success ? '' : rule;
  } catch (error) {
    return commandMessage(error, rule);
  }
}
