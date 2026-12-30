import { libraryKey, parseLibrary, writeLibrary } from './project-library-storage';
import type { ProjectLibrary, SavedProject } from './project-library-storage';
/** The stored list. Every window of Home reads it once and then writes it as a whole. */
export class SharedList {
  /** What this window last read or wrote: the text, and the projects as it has them. */
  private text: string | null = null;
  private known: SavedProject[] = [];
  seen(projects: SavedProject[]): void {
    this.text = localStorage.getItem(libraryKey);
    this.known = projects;
  }
  write(library: ProjectLibrary): void {
    writeLibrary(library);
    this.seen(library.projects);
  }
  /**
   * The list of this window with what another one did to it since. What was changed here
   * stays, and what is open here is not in Trash.
   */
  withOthers(library: ProjectLibrary): ProjectLibrary {
    const text = localStorage.getItem(libraryKey);
    if (!text || text === this.text) return library;
    const theirs = parseLibrary(text).projects;
    const changed = library.projects.filter((p) => !this.known.includes(p));
    const projects = library.projects.map((p): SavedProject => {
      const their = theirs.find(({ id }) => id === p.id);
      if (!their || changed.includes(p)) return p;
      if (p.id !== library.activeId) return their;
      return { ...p, updatedAt: their.updatedAt, file: their.file };
    });
    const isNew = ({ id }: SavedProject): boolean => !projects.some((p) => p.id === id);
    projects.push(...theirs.filter(isNew));
    this.seen(projects.filter((p) => !changed.includes(p)));
    return { ...library, projects };
  }
}
