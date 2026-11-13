import { migrateTopology } from '../topology/migrate';
import { relationshipCommand } from '../relationships/commands';
import type { AttachmentCommand } from '../relationships/schema';
import { footprintFits } from './building-validation';
import { roomsFit } from './building-spaces';
import { changedElements } from '../spatial-edits';
import type { Building, BuildingLevel } from './building-schema';
import type { ModelElement, Wall } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { projectFileSchema } from '../project-file';
import { initializeBuilding, newBuilding } from './building-initialize';
import { levelCommand } from '../level-commands';
import { transformHouse } from '../house-transform';
import { objectCommand } from './building-object-commands';
import { assertPlacedInsidePlot, placementOverflows } from './placement-bounds';
export type SingleBuildingCommand =
  | { type: 'topology-migrate' }
  | AttachmentCommand
  | { type: 'initialize' }
  | { type: 'new'; upper: number; basements: number }
  | { type: 'plot'; plot: Building['plot'] }
  | { type: 'footprint'; footprint: Building['footprint'] }
  | { type: 'move'; x: number; y: number }
  | { type: 'rotate' }
  | { type: 'level-add'; kind: 'upper' | 'basement' }
  | { type: 'level-edit'; level: BuildingLevel }
  | { type: 'level-copy'; id: string }
  | { type: 'level-delete'; id: string; reassign?: string | undefined }
  | { type: 'room'; levelId: string }
  | { type: 'asset'; assetId: string; levelId: string; roomId?: string | undefined }
  | { type: 'doorway'; roomId: string }
  | { type: 'delete-element'; id: string }
  | { type: 'window'; roomId: string; wall: Wall }
  | { type: 'circulation'; kind: 'stair' | 'ramp'; from: string; to: string }
  | { type: 'insert'; element: ModelElement }
  | { type: 'element'; element: ModelElement };
export type BuildingCommand =
  SingleBuildingCommand | { type: 'batch'; commands: SingleBuildingCommand[] };
export function applyBuildingCommand(
  file: ProjectFile,
  command: BuildingCommand,
): ProjectFile {
  const next = projectFileSchema.parse(file);
  if (command.type === 'batch') return applyBatch(next, command.commands);
  if (command.type === 'initialize')
    return projectFileSchema.parse(initializeBuilding(next));
  if (command.type === 'new')
    return projectFileSchema.parse(newBuilding(next.name, command));
  if (!next.building) throw new Error('Set up the building first.');
  const overflows = placementOverflows(next);
  if (command.type === 'topology-migrate') migrateTopology(next);
  else mutate(next, command);
  assertGeometry(next, overflows, command);
  return projectFileSchema.parse(next);
}
function assertGeometry(
  file: ProjectFile,
  overflows: Map<string, number>,
  command: BuildingCommand,
): void {
  if (!file.building) return;
  if (!footprintFits(file.building))
    throw new Error('House footprint must stay inside the plot setbacks.');
  if (!roomsFit(file.building, file.elements))
    throw new Error('Rooms must stay inside the house footprint.');
  // A copied level repeats geometry that already exists; nothing new is placed.
  if (command.type !== 'level-copy') assertPlacedInsidePlot(overflows, file);
}
function mutate(file: ProjectFile, command: SingleBuildingCommand): void {
  if (!file.building) return;
  if (relationshipCommand(file, command)) return;
  if (objectCommand(file, command)) return;
  switch (command.type) {
    case 'plot':
      file.building.plot = command.plot;
      break;
    case 'footprint':
      file.building.footprint = command.footprint;
      break;
    case 'move':
    case 'rotate':
      transformHouse(file, command);
      break;
    case 'element':
      replaceElement(file, command.element);
      break;
    default:
      levelCommand(file, command);
  }
}

function replaceElement(file: ProjectFile, element: ModelElement): void {
  if (!file.elements.some((e): boolean => e.id === element.id))
    throw new Error('Element no longer exists.');
  file.elements = changedElements(file.elements, element);
}

function applyBatch(file: ProjectFile, commands: SingleBuildingCommand[]): ProjectFile {
  if (commands.length < 1 || commands.length > 100)
    throw new Error('Batch requires 1–100 commands.');
  return commands.reduce(applyBuildingCommand, file);
}
