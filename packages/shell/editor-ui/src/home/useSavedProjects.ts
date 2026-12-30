import { useMemo, useSyncExternalStore } from 'react';
import {
  activeProjectId,
  libraryProjects,
  subscribeProjects,
} from '../projects/project-library';
import type { SavedProject } from '../projects/project-library-storage';
export interface SavedProjects {
  /** Everything outside Trash, last edited first. */
  all: SavedProject[];
  /** The project that Design shows. */
  open: SavedProject | undefined;
  others: SavedProject[];
  trash: SavedProject[];
}
export function useSavedProjects(): SavedProjects {
  const projects = useSyncExternalStore(subscribeProjects, libraryProjects);
  const active = useSyncExternalStore(subscribeProjects, activeProjectId);
  return useMemo(() => {
    const all = projects
      .filter((p) => !p.deletedAt)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    return {
      all,
      open: all.find((p) => p.id === active),
      others: all.filter((p) => p.id !== active),
      trash: projects.filter((p) => p.deletedAt),
    };
  }, [projects, active]);
}
export function namedLike(projects: SavedProject[], query: string): SavedProject[] {
  const words = query.trim().toLowerCase();
  return projects.filter((p) => p.file.name.toLowerCase().includes(words));
}
