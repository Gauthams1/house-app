import type { BuildingCommand } from '../building/building-commands';
import type { ProjectFile } from '../project-file';
import type { AttachmentCommand } from './schema';
import { localPlacement } from './geometry';
import { resolveAttachments } from './evaluate';
export function applyAttachmentCommand(
  file: ProjectFile,
  command: AttachmentCommand,
): void {
  const e = file.elements.find((item) => item.id === command.id);
  if (!e) throw new Error('Element no longer exists.');
  if (command.type === 'detach') e.attachment = undefined;
  else {
    const host = file.elements.find((item) => item.id === command.hostId);
    if (!host) throw new Error('Host no longer exists.');
    e.attachment = {
      hostId: host.id,
      frame: command.frame,
      local: command.local ?? localPlacement(e, host, command.frame),
    };
  }
  file.elements = resolveAttachments(file.elements);
}
export function assertNoDependents(all: ProjectFile['elements'], id: string): void {
  const dependents = all.filter((e) => e.attachment?.hostId === id);
  if (dependents.length)
    throw new Error(
      `Detach or rehost dependents before deleting ${id}: ${dependents.map((e) => e.id).join(', ')}`,
    );
}

export function relationshipCommand(
  file: ProjectFile,
  command: BuildingCommand,
): boolean {
  if (command.type !== 'attach' && command.type !== 'detach') return false;
  applyAttachmentCommand(file, command);
  return true;
}
