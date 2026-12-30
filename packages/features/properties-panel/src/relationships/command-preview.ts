import {
  applyBuildingCommand,
  attachmentDependents,
  traitsOf,
} from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
import type { Element } from '@house/editor-state';
export interface CommandPreview {
  command: BuildingCommand;
  /** New elements and those that become different. */
  changes: Element[];
  /** Why the command cannot be applied, or an empty string. */
  problem: string;
}
/** Tries a command on a copy, to show what it would change. */
export function previewCommand(
  file: ProjectFile,
  command: BuildingCommand,
): CommandPreview {
  const before = new Map(file.elements.map((e) => [e.id, JSON.stringify(e)]));
  try {
    const { elements } = applyBuildingCommand(file, command);
    const changes = elements.filter((e) => JSON.stringify(e) !== before.get(e.id));
    return { command, changes, problem: '' };
  } catch (error) {
    // Schema errors are written for programs, all others for people.
    const readable = error instanceof Error && !('issues' in error);
    const problem = readable ? error.message : 'It can’t be placed there.';
    return { command, changes: [], problem };
  }
}
/** "3 elements change: Table, Lamp and Vase." Names at most five of them. */
export function impactText(changes: Element[]): string {
  if (!changes.length) return 'Nothing would change.';
  const names = changes.slice(0, 5).map((e): string => e.name);
  const rest = changes.length - names.length;
  if (rest) names.push(`${String(rest)} more`);
  const last = names.pop() ?? '';
  const list = names.length ? `${names.join(', ')} and ${last}` : last;
  return `${String(changes.length)} ${changes.length === 1 ? 'element changes' : 'elements change'}: ${list}.`;
}
/** The elements that can carry this one: on its floor, and not carried by it. */
export function possibleHosts(e: Element, all: Element[]): Element[] {
  const carried = new Set(attachmentDependents(all, e.id).map((other) => other.id));
  const anchor = e.architecture?.anchor;
  return all.filter(
    (host): boolean =>
      host.id !== e.id &&
      (host.levelId ?? 'G') === (e.levelId ?? 'G') &&
      traitsOf(host).attachmentHost &&
      !carried.has(host.id) &&
      (!anchor || !host.architecture || host.architecture.anchor === anchor),
  );
}
/** Only what has a height of its own can carry something on its top. */
export function hasTop(host: Element | undefined): boolean {
  return host?.kind === 'room' || host?.height !== undefined;
}
