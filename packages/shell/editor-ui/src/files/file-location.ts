import { notify } from '@house/editor-react';
import { parseProject } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge, ProjectFileInfo } from '@house/desktop-bridge';
import { activeProjectId, libraryProjects } from '../projects/project-library';
import type { SavedProject } from '../projects/project-library-storage';
import { takeFile } from './file-actions';
import { changeFileSession, fileSession, rememberFileInfo } from './file-session';
import { fileDigest, fileSnapshot } from './file-snapshot';
interface Located {
  project: SavedProject;
  info: ProjectFileInfo;
}
/**
 * Finds out which file the open project belongs to. That file has the newest work when Home
 * could not keep the project on this device, so it has to be read before autosave starts.
 */
export async function locateFile(store: EditorStore, id: string): Promise<void> {
  const bridge = window.houseDesktop?.files;
  const project = libraryProjects().find((p) => p.id === id);
  if (!bridge || !project) return;
  try {
    const info = await bridge.info(id);
    const text = info && (await newerText(store, bridge, { info, project }));
    if (id !== activeProjectId() || fileSession().files[id] !== undefined) return;
    if (text) showFile(store, { info, project }, text);
    rememberFileInfo(id, info);
  } catch {
    changeFileSession({ message: 'File location unavailable' });
  }
}
async function newerText(
  store: EditorStore,
  { newer }: ProjectFileBridge,
  { info, project }: Located,
): Promise<string | null> {
  if (!newer || (await fileDigest(fileSnapshot(store))) === info.digest) return null;
  // A file that cannot be read cannot be written over either.
  return newer({ projectId: project.id, keptAt: project.updatedAt }).catch(() => null);
}
function showFile(store: EditorStore, { info, project }: Located, text: string): void {
  takeFile(store, project, parseProject(text));
  notify(`${info.name} is newer than what Home had kept, so you see the file.`);
}
