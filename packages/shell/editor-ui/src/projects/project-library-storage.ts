import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { formerName, requestedHouse } from './example-projects';
export interface SavedProject {
  id: string;
  updatedAt: number;
  deletedAt?: number;
  file: ProjectFile;
}
export interface ProjectLibrary {
  version: 2;
  activeId: string;
  projects: SavedProject[];
}
/** A project that is fine but cannot be kept, with a message for the person. */
export class LibraryError extends Error {}
/** What to show of an error: the words of Home, or for a technical one those of the place. */
export function shownText(error: unknown, otherwise: string): string {
  return error instanceof LibraryError ? error.message : otherwise;
}
export const libraryKey = 'house-project-library-v2';
/** Only read, and only until there is a list under the new key. */
export const oldLibraryKey = 'house-project-library-v1';
export function savedProject(file: ProjectFile): SavedProject {
  return {
    id: crypto.randomUUID(),
    updatedAt: Date.now(),
    file: projectFileSchema.parse(file),
  };
}
function parseRecord(value: unknown): SavedProject {
  if (typeof value !== 'object' || value === null)
    throw new Error('Invalid saved project.');
  const record = value as Partial<SavedProject>;
  if (typeof record.id !== 'string' || !/^[\w-]{1,80}$/.test(record.id))
    throw new Error('Invalid project identifier.');
  if (
    typeof record.updatedAt !== 'number' ||
    !Number.isFinite(new Date(record.updatedAt).getTime())
  )
    throw new Error('Invalid project timestamp.');
  return {
    id: record.id,
    updatedAt: record.updatedAt,
    file: projectFileSchema.parse(record.file),
    ...deletedMetadata(record.deletedAt),
  };
}
export function parseLibrary(text: string): ProjectLibrary {
  if (text.length > 10_000_000)
    throw new Error('Project library exceeds local capacity.');
  const data = JSON.parse(text) as Partial<ProjectLibrary> | null;
  if (data?.version !== 2 || !Array.isArray(data.projects) || data.projects.length > 100)
    throw new Error('Invalid project library. Export a backup before repairing storage.');
  const projects = data.projects.map(parseRecord);
  if (new Set(projects.map((p): string => p.id)).size !== projects.length)
    throw new Error('Duplicate project identifiers.');
  if (!validActiveProject(projects, data.activeId))
    throw new Error('Active project is missing.');
  return { version: 2, activeId: data.activeId ?? '', projects };
}
export function readLibrary(current: ProjectFile): ProjectLibrary {
  const raw = localStorage.getItem(libraryKey);
  if (raw) return parseLibrary(raw);
  const legacy = localStorage.getItem(oldLibraryKey);
  const files = legacy ? projectFileSchema.array().max(20).parse(JSON.parse(legacy)) : [];
  const projects = files.map(savedProject);
  includeRequestedHouse(projects);
  const active =
    projects.find((p): boolean => JSON.stringify(p.file) === JSON.stringify(current)) ??
    savedProject(current);
  if (!projects.includes(active)) projects.unshift(active);
  return { version: 2, activeId: active.id, projects };
}
function includeRequestedHouse(projects: SavedProject[]): void {
  if (!requestedHouse) return;
  const names = [requestedHouse.name, formerName];
  if (!projects.some((p) => names.includes(p.file.name)))
    projects.push(savedProject(requestedHouse));
}
export function writeLibrary(library: ProjectLibrary): void {
  const text = JSON.stringify(library);
  parseLibrary(text);
  try {
    if (localStorage.getItem(libraryKey) !== text) localStorage.setItem(libraryKey, text);
  } catch {
    throw new LibraryError('Storage on this device is full or unavailable.');
  }
}

function deletedMetadata(value: unknown): { deletedAt?: number } {
  if (value === undefined) return {};
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
    throw new Error('Invalid deleted project timestamp.');
  return { deletedAt: value };
}

function validActiveProject(projects: SavedProject[], id: unknown): boolean {
  return id === '' || projects.some((p): boolean => p.id === id && !p.deletedAt);
}

export interface RememberedView {
  level: string;
  view: 'plan' | '3d';
}
export interface Entry extends RememberedView {
  at: number;
}
export type Views = Record<string, Entry>;
export const viewsKey = 'house-project-views-v1';
const maxViews = 100;
const idPattern = /^[\w-]{1,80}$/;
const validLevel = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0 && v.length <= 80;
const validView = (v: unknown): v is RememberedView['view'] => v === 'plan' || v === '3d';
function parseEntry(value: unknown): Entry | undefined {
  if (typeof value !== 'object' || value === null) return;
  const { level, view, at } = value as Partial<Record<keyof Entry, unknown>>;
  if (!validLevel(level) || !validView(view)) return;
  return typeof at === 'number' && Number.isFinite(at) ? { level, view, at } : undefined;
}
function entriesOf(data: { version?: unknown; views?: unknown }): Views {
  if (data.version !== 1 || typeof data.views !== 'object' || !data.views) return {};
  const views: Views = {};
  for (const [id, value] of Object.entries(data.views)) {
    const entry = idPattern.test(id) ? parseEntry(value) : undefined;
    if (entry) views[id] = entry;
  }
  return views;
}
/** Tolerant reader: unreadable text or an unknown version means no memory at all. */
export function parseViews(text: string | null): Views {
  if (!text || text.length > 200_000) return {};
  try {
    return entriesOf(JSON.parse(text) as { version?: unknown; views?: unknown });
  } catch {
    return {};
  }
}
/** Keeps the most recently used projects so the record stays bounded. */
export function serializeViews(views: Views): string {
  const newest = Object.entries(views)
    .sort(([, a], [, b]): number => b.at - a.at)
    .slice(0, maxViews);
  return JSON.stringify({ version: 1, views: Object.fromEntries(newest) });
}
/** A remembered floor applies only while that floor still exists in the project. */
export function resolveView(
  entry: Entry | undefined,
  levelIds: string[],
): { level?: string; view: RememberedView['view'] } {
  const level = entry && levelIds.includes(entry.level) ? entry.level : undefined;
  return { ...(level ? { level } : {}), view: entry?.view ?? 'plan' };
}
export function readViews(): Views {
  try {
    return parseViews(localStorage.getItem(viewsKey));
  } catch {
    return {};
  }
}
export function writeViews(views: Views): void {
  try {
    localStorage.setItem(viewsKey, serializeViews(views));
  } catch {
    return;
  }
}
