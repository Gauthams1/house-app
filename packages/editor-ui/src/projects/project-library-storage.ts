import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { exampleProjects } from './example-projects';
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
export const libraryKey = 'house-project-library-v2';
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
  const legacy = localStorage.getItem('house-project-library-v1');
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
  const requested = exampleProjects.find((p): boolean => p.name === 'test mcp');
  if (requested && !projects.some((p): boolean => p.file.name === requested.name))
    projects.push(savedProject(requested));
}
export function writeLibrary(library: ProjectLibrary): void {
  const text = JSON.stringify(library);
  parseLibrary(text);
  if (localStorage.getItem(libraryKey) !== text) localStorage.setItem(libraryKey, text);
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
