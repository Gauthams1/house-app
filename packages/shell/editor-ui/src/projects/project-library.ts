import { Observable } from '@house/editor-react';
import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { readLibrary, savedProject } from './project-library-storage';
import type { ProjectLibrary, SavedProject } from './project-library-storage';
import { SharedList } from './shared-list';
import { libraryTracker, unreadableLibrary } from './unreadable-recovery';
import type { UnreadableRecovery } from './unreadable-recovery';
const sameLibrary = (a: ProjectLibrary, b: ProjectLibrary): boolean =>
  a.activeId === b.activeId && a.projects === b.projects;
const missing = (): Error => new Error('Project no longer exists.');
/** A project that is fine but cannot be added, with a message for the person. */
export class LibraryError extends Error {}
const sameFile = (a: unknown, b: unknown): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/** Saved-project library: observable state plus the persistence bookkeeping around it. */
export class ProjectLibraryService {
  private readonly state = new Observable<ProjectLibrary>(
    { version: 2, activeId: '', projects: [] },
    sameLibrary,
  );
  private readonly now: () => number;
  private readonly unreadable: UnreadableRecovery;
  private readonly dirty = new Observable(true);
  private readonly shared = new SharedList();
  private lastDocument: ProjectFile | undefined;
  private lastId = '';
  readonly subscribe = this.state.subscribe;
  /** Whether something is only in memory, not on this device. */
  readonly unsaved = this.dirty.get;
  readonly subscribeUnsaved = this.dirty.subscribe;

  constructor(now: () => number = Date.now, unreadable = libraryTracker()) {
    this.now = now;
    this.unreadable = unreadable;
  }
  projects(): SavedProject[] {
    return this.state.get().projects;
  }
  activeId(): string {
    return this.state.get().activeId;
  }
  initialize(file: ProjectFile, persistent: boolean): ProjectFile {
    this.unreadable.release();
    this.dirty.reset(true);
    this.lastDocument = undefined;
    this.lastId = '';
    const library = this.load(file);
    this.commit(library, persistent);
    return structuredClone(
      library.projects.find((p): boolean => p.id === library.activeId)?.file ?? file,
    );
  }
  private load(file: ProjectFile): ProjectLibrary {
    try {
      this.shared.seen([]);
      this.state.reset(readLibrary(file));
      this.shared.seen(this.projects());
    } catch (error) {
      this.unreadable.block();
      const active = savedProject(file);
      this.state.reset({ version: 2, activeId: active.id, projects: [active] });
      throw error;
    }
    return this.state.get();
  }
  save(file: ProjectFile, persistent: boolean): void {
    this.pull(file, persistent);
    const library = this.state.get();
    if (!library.activeId) return;
    const projects = this.unchanged(file) ? library.projects : this.withCurrent(file);
    this.commit({ ...library, projects }, persistent);
    this.lastDocument = file;
    this.lastId = library.activeId;
  }
  open(id: string, here: ProjectFile, persistent: boolean): ProjectFile {
    const current = this.pull(here, persistent);
    const target = this.state.get().projects.find((p) => p.id === id && !p.deletedAt);
    if (!target) throw missing();
    this.commit(
      { ...this.state.get(), activeId: id, projects: this.withCurrent(current) },
      persistent,
    );
    return structuredClone(target.file);
  }
  create(file: ProjectFile, here: ProjectFile, persistent: boolean): ProjectFile {
    const current = this.pull(here, persistent);
    if (this.projects().length >= 100)
      throw new LibraryError(
        'Home keeps up to 100 projects on this device, with those in Trash.',
      );
    const project = savedProject(file);
    const projects = [...this.withCurrent(current), project];
    this.commit({ ...this.state.get(), activeId: project.id, projects }, persistent);
    return structuredClone(project.file);
  }
  setTrashed(id: string, trashed: boolean, here: ProjectFile, persistent: boolean): void {
    const current = this.pull(here, persistent);
    const library = this.state.get();
    const target = library.projects.find((p): boolean => p.id === id);
    if (!target || Boolean(target.deletedAt) === trashed)
      throw new Error('Project state changed; refresh the project list.');
    const projects = this.withCurrent(current).map((p): SavedProject => {
      if (p.id !== id) return p;
      const record = { ...p };
      delete record.deletedAt;
      return trashed ? { ...record, deletedAt: this.now() } : record;
    });
    const activeId = trashed && id === library.activeId ? '' : library.activeId;
    this.commit({ ...library, projects, activeId }, persistent);
    this.lastDocument = undefined;
  }
  rename(id: string, name: string, here: ProjectFile, persistent: boolean): void {
    const parsed = projectFileSchema.shape.name.parse(name.trim());
    const current = this.pull(here, persistent);
    if (!this.live(id)) throw missing();
    const projects = this.withCurrent(current).map((p) =>
      p.id === id
        ? { ...p, updatedAt: this.now(), file: { ...p.file, name: parsed } }
        : p,
    );
    this.commit({ ...this.state.get(), projects }, persistent);
    this.lastDocument = undefined;
  }
  replaceFile(
    id: string,
    file: ProjectFile,
    here: ProjectFile,
    persistent: boolean,
  ): void {
    const current = this.pull(here, persistent);
    if (!this.live(id)) throw missing();
    const parsed = projectFileSchema.parse(file);
    const projects = this.withCurrent(current).map((p) =>
      p.id === id ? { ...p, file: parsed, updatedAt: this.now() } : p,
    );
    this.commit({ ...this.state.get(), activeId: id, projects }, persistent);
    this.lastDocument = undefined;
  }
  private live(id: string): boolean {
    return this.projects().some((p) => p.id === id && !p.deletedAt);
  }
  private openFile(): ProjectFile | undefined {
    return this.projects().find(({ id }) => id === this.activeId())?.file;
  }
  /**
   * Takes over what another window did to the list. Returns the open project: as it is in
   * the list, unless it was changed here.
   */
  private pull(here: ProjectFile, persistent: boolean): ProjectFile {
    if (persistent && !this.unreadable.isBlocked())
      this.state.set(this.shared.withOthers(this.state.get()));
    return this.unchanged(here) ? (this.openFile() ?? here) : here;
  }
  private commit(next: ProjectLibrary, persistent: boolean): void {
    const changed = !sameLibrary(this.state.get(), next);
    if (persistent && this.unreadable.isBlocked())
      throw new Error('Saved project storage is invalid; original data is preserved.');
    const pending = changed || this.dirty.get();
    if (persistent && pending) this.shared.write(next);
    this.state.set(next);
    this.dirty.set(!persistent && pending);
  }
  private withCurrent(file: ProjectFile): SavedProject[] {
    const parsed = projectFileSchema.parse(file);
    const { activeId, projects } = this.state.get();
    if (sameFile(projects.find((p): boolean => p.id === activeId)?.file, parsed))
      return projects;
    return projects.map((p): SavedProject =>
      p.id !== activeId || sameFile(p.file, parsed)
        ? p
        : { ...p, file: parsed, updatedAt: this.now() },
    );
  }
  private unchanged(file: ProjectFile): boolean {
    return (
      this.lastId === this.activeId() &&
      this.lastDocument?.name === file.name &&
      this.lastDocument.elements === file.elements &&
      this.lastDocument.building === file.building
    );
  }
}
const library = new ProjectLibraryService(Date.now, unreadableLibrary);
export const subscribeProjects = library.subscribe;
export const projectsUnsaved = library.unsaved;
export const subscribeUnsaved = library.subscribeUnsaved;
export const libraryProjects = library.projects.bind(library);
export const activeProjectId = library.activeId.bind(library);
export const initializeProjectLibrary = library.initialize.bind(library);
export const saveActiveProject = library.save.bind(library);
export const openLibraryProject = library.open.bind(library);
export const createLibraryProject = library.create.bind(library);
export const setProjectTrashed = library.setTrashed.bind(library);
export const renameLibraryProject = library.rename.bind(library);
export const openLibraryFile = library.replaceFile.bind(library);
