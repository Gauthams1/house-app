import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { readLibrary, savedProject, writeLibrary } from './project-library-storage';
import type { ProjectLibrary, SavedProject } from './project-library-storage';
let library: ProjectLibrary = { version: 2, activeId: '', projects: [] };
let blocked = false;
let dirty = true;
let lastDocument: ProjectFile | undefined;
let lastId = '';
const listeners = new Set<() => void>();
export function subscribeProjects(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}
export function libraryProjects(): SavedProject[] {
  return library.projects;
}
export function activeProjectId(): string {
  return library.activeId;
}
function commit(next: ProjectLibrary, persistent: boolean): void {
  const changed =
    next.activeId !== library.activeId || next.projects !== library.projects;
  persistLibrary(next, persistent, changed);
  if (!changed) return;
  library = next;
  for (const listener of listeners) listener();
}
function persistLibrary(
  next: ProjectLibrary,
  persistent: boolean,
  changed: boolean,
): void {
  if (persistent && blocked)
    throw new Error('Saved project storage is invalid; original data is preserved.');
  if (persistent && (changed || dirty)) writeLibrary(next);
  dirty = !persistent && (changed || dirty);
}

export function initializeProjectLibrary(
  file: ProjectFile,
  persistent: boolean,
): ProjectFile {
  resetSession();
  try {
    library = readLibrary(file);
  } catch (error) {
    blocked = true;
    const active = savedProject(file);
    library = { version: 2, activeId: active.id, projects: [active] };
    throw error;
  }
  commit(library, persistent);
  return structuredClone(
    library.projects.find((p): boolean => p.id === library.activeId)?.file ?? file,
  );
}
function withCurrent(file: ProjectFile): SavedProject[] {
  const parsed = projectFileSchema.parse(file);
  const active = library.projects.find((p): boolean => p.id === library.activeId);
  if (JSON.stringify(active?.file) === JSON.stringify(parsed)) return library.projects;
  return library.projects.map((p): SavedProject =>
    p.id !== library.activeId || JSON.stringify(p.file) === JSON.stringify(parsed)
      ? p
      : { ...p, file: parsed, updatedAt: Date.now() },
  );
}
export function saveActiveProject(file: ProjectFile, persistent: boolean): void {
  if (!library.activeId) return;
  commit(
    {
      ...library,
      projects: documentUnchanged(file) ? library.projects : withCurrent(file),
    },
    persistent,
  );
  lastDocument = file;
  lastId = library.activeId;
}
function documentUnchanged(file: ProjectFile): boolean {
  return (
    lastId === library.activeId &&
    lastDocument?.name === file.name &&
    lastDocument.elements === file.elements &&
    lastDocument.building === file.building
  );
}
export function openLibraryProject(
  id: string,
  current: ProjectFile,
  persistent: boolean,
): ProjectFile {
  const target = library.projects.find((p): boolean => p.id === id && !p.deletedAt);
  if (!target) throw new Error('Project no longer exists.');
  commit({ ...library, activeId: id, projects: withCurrent(current) }, persistent);
  return structuredClone(target.file);
}
export function createLibraryProject(
  file: ProjectFile,
  current: ProjectFile,
  persistent: boolean,
): ProjectFile {
  if (library.projects.length >= 100)
    throw new Error('Export projects before adding more.');
  const project = savedProject(file);
  commit(
    { ...library, activeId: project.id, projects: [...withCurrent(current), project] },
    persistent,
  );
  return structuredClone(project.file);
}

function resetSession(): void {
  blocked = false;
  dirty = true;
  lastDocument = undefined;
  lastId = '';
}

export function setProjectTrashed(
  id: string,
  trashed: boolean,
  current: ProjectFile,
  persistent: boolean,
): void {
  const target = library.projects.find((p): boolean => p.id === id);
  if (!target || Boolean(target.deletedAt) === trashed)
    throw new Error('Project state changed; refresh the project list.');
  const projects = withCurrent(current).map((p): SavedProject => {
    if (p.id !== id) return p;
    const record = { ...p };
    delete record.deletedAt;
    return trashed ? { ...record, deletedAt: Date.now() } : record;
  });
  commit(
    {
      ...library,
      projects,
      activeId: trashed && id === library.activeId ? '' : library.activeId,
    },
    persistent,
  );
  lastDocument = undefined;
}

export function renameLibraryProject(
  id: string,
  name: string,
  current: ProjectFile,
  persistent: boolean,
): void {
  const parsed = projectFileSchema.shape.name.parse(name.trim());
  if (!library.projects.some((p) => p.id === id && !p.deletedAt))
    throw new Error('Project no longer exists.');
  const projects = withCurrent(current).map((p) =>
    p.id === id ? { ...p, updatedAt: Date.now(), file: { ...p.file, name: parsed } } : p,
  );
  commit({ ...library, projects }, persistent);
  lastDocument = undefined;
}

export function openLibraryFile(
  id: string,
  file: ProjectFile,
  current: ProjectFile,
  persistent: boolean,
): void {
  if (!library.projects.some((project) => project.id === id && !project.deletedAt))
    throw new Error('Project no longer exists.');
  const parsed = projectFileSchema.parse(file);
  const projects = withCurrent(current).map((project) =>
    project.id === id ? { ...project, file: parsed, updatedAt: Date.now() } : project,
  );
  commit({ ...library, activeId: id, projects }, persistent);
  lastDocument = undefined;
}
