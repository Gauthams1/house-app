import { traitsOf } from '../element-schema';
import { bindRoom } from '../topology/migrate';
import type { ProjectFile } from '../project-file';
import type { ModelElement } from '../element-schema';
import { addWindow, addCirculation } from './building-placement';
import { newBuildingRoom } from './building-room';
import { deletedElements } from '../spatial-edits';
import { newDoor } from '../door-placement';
import { nextElementId } from './building-initialize';
import { currentAssetId, assetCatalog, isPlaceable } from '@house/asset-catalog';
export function placeDoor(file: ProjectFile, { roomId: id }: { roomId: string }): void {
  const room = file.elements.find((e): boolean => e.id === id && e.kind === 'room');
  if (!room) throw new Error('Select an existing room.');
  const door = newDoor(room, nextElementId(file.elements, 'D'), file.elements);
  if (!door) throw new Error('No free doorway span.');
  file.elements.push({ ...door, levelId: room.levelId ?? 'G' });
}
export function placeAsset(
  file: ProjectFile,
  command: { assetId: string; levelId: string; roomId?: string | undefined },
): void {
  const asset = assetCatalog.find(
    (a): boolean => a.id === currentAssetId(command.assetId),
  );
  const host = file.elements.find((e): boolean => e.id === command.roomId);
  const f = file.building?.footprint;
  if (!asset || !isPlaceable(asset) || !f)
    throw new Error('Choose a local catalog model.');
  file.elements.push({
    id: nextElementId(file.elements, 'F'),
    name: asset.name,
    kind: 'furniture',
    levelId: command.levelId,
    ...(command.roomId ? { roomId: command.roomId } : {}),
    x: host ? host.x + host.width / 2 : f.x + 1.5,
    y: host ? host.y + host.depth / 2 : f.y + 1.5,
    width: asset.width,
    depth: asset.depth,
    rotation: 0,
    material: 'stone',
    assetId: asset.id,
  });
}

export function insertArchitecture(
  file: ProjectFile,
  { element: e }: { element: ModelElement },
): void {
  if (!traitsOf(e).architectural) throw new Error('Choose an architectural element.');
  file.elements.push(e);
}

export function placeRoom(file: ProjectFile, { levelId }: { levelId: string }): void {
  if (!file.building) return;
  const room = newBuildingRoom(file.building, file.elements, levelId);
  if (file.elements.some((e) => !!e.wallBindings)) bindRoom(room, file.elements);
  file.elements.push(room);
}

export function placeWindow(
  file: ProjectFile,
  command: Parameters<typeof addWindow>[1],
): void {
  file.elements.push(addWindow(file, command));
}

export function placeCirculation(
  file: ProjectFile,
  command: Parameters<typeof addCirculation>[1],
): void {
  file.elements.push(addCirculation(file, command));
}

export function deleteElement(file: ProjectFile, { id }: { id: string }): void {
  file.elements = deletedElements(file.elements, id);
}
