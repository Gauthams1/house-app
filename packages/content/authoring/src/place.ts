import { applyBuildingCommand, elementSchema } from '@house/project-model';
import type { BuildingCommand, ModelElement, ProjectFile } from '@house/project-model';

export type Refs = Record<string, string>;

const mapped = (refs: Refs, id: string): string => refs[id] ?? id;

/** Rewrite local refs to generated ids in the command's host room. */
export function resolveCommand(command: BuildingCommand, refs: Refs): BuildingCommand {
  if (command.type === 'doorway' || command.type === 'window')
    return { ...command, roomId: mapped(refs, command.roomId) };
  if (command.type === 'asset' && command.roomId)
    return { ...command, roomId: mapped(refs, command.roomId) };
  return command;
}

/** Rewrite local refs inside an element's host and opening fields. */
export function resolveElement(element: ModelElement, refs: Refs): ModelElement {
  const { opening } = element;
  return {
    ...element,
    ...(element.roomId ? { roomId: mapped(refs, element.roomId) } : {}),
    ...(opening ? { opening: resolveOpeningRefs(opening, refs) } : {}),
  };
}

function resolveOpeningRefs(
  opening: NonNullable<ModelElement['opening']>,
  refs: Refs,
): NonNullable<ModelElement['opening']> {
  const { hostWallId, destinationId } = opening;
  return {
    ...opening,
    roomId: mapped(refs, opening.roomId),
    ...(hostWallId ? { hostWallId: mapped(refs, hostWallId) } : {}),
    ...(destinationId ? { destinationId: mapped(refs, destinationId) } : {}),
  };
}

/** The one element a command added; anything else means the recipe is wrong. */
export function addedElement(before: ProjectFile, after: ProjectFile): ModelElement {
  const known = new Set(before.elements.map((e): string => e.id));
  const added = after.elements.filter((e): boolean => !known.has(e.id));
  const [only] = added;
  if (!only || added.length !== 1)
    throw new Error(`Expected one new element, got ${String(added.length)}.`);
  return only;
}

export const apply = (file: ProjectFile, command: BuildingCommand): ProjectFile =>
  applyBuildingCommand(file, command);

/** Apply a patch to a created element; undefined fields leave it unchanged. */
export function applySet(created: ModelElement, set: object): ModelElement {
  const defined = Object.entries(set).filter(([, value]): boolean => value !== undefined);
  return elementSchema.parse({ ...created, ...Object.fromEntries(defined) });
}
