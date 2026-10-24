import { resolveAttachments } from './relationships/evaluate';
import type { ProjectFile } from './project-file';
import type { ModelElement } from './element-schema';
import { uniqueLevelId } from './level-commands';
import { nextElementId } from './building/building-initialize';
export function copyLevel(file: ProjectFile, id: string): void {
  const building = file.building;
  const source = building?.levels.find((l): boolean => l.id === id);
  if (!building || !source) throw new Error('Floor not found.');
  const target = uniqueLevelId(file, 'L');
  building.levels.push({
    ...source,
    id: target,
    name: `${source.name} copy`,
    kind: 'upper',
    elevation: Math.max(...building.levels.map((l): number => l.elevation)) + 3,
  });
  const originals = file.elements.filter(
    (e): boolean =>
      (e.levelId ?? 'G') === id && !e.circulation && e.architecture?.anchor !== 'site',
  );
  const ids = new Map<string, string>();
  const copies = originals.map((e): ModelElement => allocateCopy(file, e, target, ids));
  for (const copy of copies) remapHosts(copy, ids);
  file.elements = resolveAttachments(file.elements);
}
function allocateCopy(
  file: ProjectFile,
  e: ModelElement,
  levelId: string,
  ids: Map<string, string>,
): ModelElement {
  const id = nextElementId(file.elements, e.kind[0]?.toUpperCase() ?? 'E');
  ids.set(e.id, id);
  const copy = { ...e, id, levelId };
  file.elements.push(copy);
  return copy;
}
function remapHosts(e: ModelElement, ids: Map<string, string>): void {
  if (e.attachment)
    e.attachment = {
      ...e.attachment,
      hostId: ids.get(e.attachment.hostId) ?? e.attachment.hostId,
    };
  remapBoundaries(e, ids);
  if (e.roomId) e.roomId = ids.get(e.roomId);
  if (!e.opening) return;
  const opening = {
    ...e.opening,
    hostWallId: ids.get(e.opening.hostWallId ?? ''),
    roomId: ids.get(e.opening.roomId) ?? e.opening.roomId,
  };
  if (opening.destinationId) opening.destinationId = ids.get(opening.destinationId);
  e.opening = opening;
}
export function removeLevel(
  file: ProjectFile,
  command: { id: string; reassign?: string | undefined },
): void {
  const building = file.building;
  const source = building?.levels.find((l): boolean => l.id === command.id);
  if (!source || !building || source.kind === 'ground')
    throw new Error('Ground floor must remain.');
  if (
    command.reassign &&
    !building.levels.some((l): boolean => l.id === command.reassign && l.id !== source.id)
  )
    throw new Error('Choose another existing floor.');
  file.elements = file.elements.filter(
    (e): boolean =>
      !e.circulation ||
      (e.circulation.from !== source.id && e.circulation.to !== source.id),
  );
  file.elements = command.reassign
    ? file.elements.map((e): ModelElement =>
        e.levelId === source.id ? { ...e, levelId: command.reassign } : e,
      )
    : file.elements.filter((e): boolean => e.levelId !== source.id);
  building.levels = building.levels.filter((l): boolean => l.id !== source.id);
}

function remapBoundaries(e: ModelElement, ids: Map<string, string>): void {
  const b = e.wallBindings;
  if (!b) return;
  e.wallBindings = {
    north: ids.get(b.north) ?? b.north,
    east: ids.get(b.east) ?? b.east,
    south: ids.get(b.south) ?? b.south,
    west: ids.get(b.west) ?? b.west,
  };
}
