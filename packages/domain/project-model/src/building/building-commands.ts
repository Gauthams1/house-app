import { migrateTopology } from '../topology/migrate';
import { applyAttachmentCommand } from '../relationships/commands';
import type { AttachmentCommand } from '../relationships/schema';
import { footprintFits } from './building-validation';
import { roomsFit } from './building-spaces';
import { changedElements } from '../spatial-edits';
import type { Building, BuildingLevel, Site } from './building-schema';
import type { ModelElement, Wall } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { projectFileSchema } from '../project-file';
import { initializeBuilding, newBuilding } from './building-initialize';
import { addLevel, editLevel } from '../level-commands';
import { copyLevel, removeLevel } from '../level-copy';
import { transformHouse } from '../house-transform';
import {
  deleteElement,
  insertArchitecture,
  placeAsset,
  placeCirculation,
  placeDoor,
  placeRoom,
  placeWindow,
} from './building-object-commands';
import { assertPlacedInsidePlot, placementOverflows } from './placement-bounds';
export type SingleBuildingCommand =
  | { type: 'topology-migrate' }
  | AttachmentCommand
  | { type: 'initialize' }
  | { type: 'new'; upper: number; basements: number }
  | { type: 'plot'; plot: Building['plot'] }
  | { type: 'site'; site: Site }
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
type CommandOf<K extends SingleBuildingCommand['type']> = Extract<
  SingleBuildingCommand,
  { type: K }
>;
// A project command replaces the whole file; a building command edits it in place.
type CommandEntry<C> =
  | { scope: 'project'; run: (file: ProjectFile, command: C) => ProjectFile }
  | { scope: 'building'; run: (file: ProjectFile, command: C) => void };
const entry = <C>(run: (file: ProjectFile, command: C) => void): CommandEntry<C> => ({
  scope: 'building',
  run,
});
// Adding a command type without an entry here fails to compile.
export const commandRegistry: {
  [K in SingleBuildingCommand['type']]: CommandEntry<CommandOf<K>>;
} = {
  initialize: { scope: 'project', run: (file) => initializeBuilding(file) },
  new: { scope: 'project', run: (file, c) => newBuilding(file.name, c) },
  'topology-migrate': entry(migrateTopology),
  attach: entry(applyAttachmentCommand),
  detach: entry(applyAttachmentCommand),
  plot: entry((file, c) => {
    if (file.building) file.building.plot = c.plot;
  }),
  site: entry((file, c) => {
    if (file.building) file.building.site = c.site;
  }),
  footprint: entry((file, c) => {
    if (file.building) file.building.footprint = c.footprint;
  }),
  move: entry(transformHouse),
  rotate: entry(transformHouse),
  element: entry((file, c) => {
    replaceElement(file, c.element);
  }),
  'level-add': entry(addLevel),
  'level-edit': entry(editLevel),
  'level-copy': entry((file, c) => {
    copyLevel(file, c.id);
  }),
  'level-delete': entry(removeLevel),
  room: entry(placeRoom),
  asset: entry(placeAsset),
  doorway: entry(placeDoor),
  'delete-element': entry(deleteElement),
  window: entry(placeWindow),
  circulation: entry(placeCirculation),
  insert: entry(insertArchitecture),
};
export function applyBuildingCommand(
  file: ProjectFile,
  command: BuildingCommand,
): ProjectFile {
  const next = projectFileSchema.parse(file);
  if (command.type === 'batch') return applyBatch(next, command.commands);
  const { scope, run } = commandRegistry[
    command.type
  ] as CommandEntry<SingleBuildingCommand>;
  if (scope === 'project') return projectFileSchema.parse(run(next, command));
  if (!next.building) throw new Error('Set up the building first.');
  const overflows = placementOverflows(next);
  run(next, command);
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
