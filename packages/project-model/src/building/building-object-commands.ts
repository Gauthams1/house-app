import { bindRoom } from '../topology/migrate';
import type { ProjectFile } from '../project-file';
import type { BuildingCommand } from './building-commands';
import { addWindow, addCirculation } from './building-placement';
import { newBuildingRoom } from './building-room';
import { deletedElements } from '../spatial-edits';
import { newDoor } from '../door-placement';
import { nextElementId } from './building-initialize';
import { assetCatalog } from '../asset-catalog';
export function objectCommand(file: ProjectFile, command: BuildingCommand): boolean {
  switch (command.type) {
    case 'insert':
      insertArchitecture(file, command.element);
      return true;
    case 'window':
      file.elements.push(addWindow(file, command));
      return true;
    case 'circulation':
      file.elements.push(addCirculation(file, command));
      return true;
    case 'room':
      placeRoom(file, command.levelId);
      return true;
    case 'asset':
      placeAsset(file, command);
      return true;
    case 'doorway':
      placeDoor(file, command.roomId);
      return true;
    case 'delete-element':
      file.elements = deletedElements(file.elements, command.id);
      return true;
    default:
      return false;
  }
}
function placeDoor(file: ProjectFile, id: string): void {
  const room = file.elements.find((e): boolean => e.id === id && e.kind === 'room');
  if (!room) throw new Error('Select an existing room.');
  const door = newDoor(room, nextElementId(file.elements, 'D'), file.elements);
  if (!door) throw new Error('No free doorway span.');
  file.elements.push({ ...door, levelId: room.levelId ?? 'G' });
}
function placeAsset(
  file: ProjectFile,
  command: { assetId: string; levelId: string; roomId?: string | undefined },
): void {
  const asset = assetCatalog.find((a): boolean => a.id === command.assetId);
  const host = file.elements.find((e): boolean => e.id === command.roomId);
  const f = file.building?.footprint;
  if (!asset || (!asset.model && !['vehicle', 'builtin'].includes(asset.kind)) || !f)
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

function insertArchitecture(
  file: ProjectFile,
  e: import('../element-schema').ModelElement,
): void {
  if (!['component', 'void'].includes(e.kind))
    throw new Error('Choose an architectural element.');
  file.elements.push(e);
}

function placeRoom(file: ProjectFile, levelId: string): void {
  if (!file.building) return;
  const room = newBuildingRoom(file.building, file.elements, levelId);
  if (file.elements.some((e) => !!e.wallBindings)) bindRoom(room, file.elements);
  file.elements.push(room);
}
