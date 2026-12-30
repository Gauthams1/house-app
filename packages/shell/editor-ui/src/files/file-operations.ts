import { notify } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge } from '@house/desktop-bridge';
import { activeProjectId, projectsUnsaved } from '../projects/project-library';
import { storageError } from '../projects/recovery-storage';
import { performFileAction, writeNativeFile, readNativeFile } from './file-actions';
import { fileSession, changeFileSession } from './file-session';
import type { FileAction } from './file-session';
import { fileDigest, fileSnapshot } from './file-snapshot';
import { deviceSaving, failureText, fileSaving, problemOf } from './saving';
type Task = (bridge: ProjectFileBridge) => Promise<unknown>;
export async function runFileOperation(
  store: EditorStore,
  action: FileAction,
): Promise<void> {
  if (fileSession().prompt) return;
  await attempt(action, async (bridge) => {
    const leaves = action === 'open' || action === 'import';
    const projectId = activeProjectId();
    if (leaves && projectId && !(await isKept(store)))
      changeFileSession({ prompt: { action, projectId, text: fileSnapshot(store) } });
    else await performFileAction(store, bridge, action);
  });
}
export async function resolveFilePrompt(
  store: EditorStore,
  save: boolean,
): Promise<void> {
  const { prompt } = fileSession();
  if (!prompt) return;
  await attempt(save ? 'save' : prompt.action, async (bridge) => {
    if (prompt.projectId !== activeProjectId() || prompt.text !== fileSnapshot(store))
      throw new Error('Project changed. Cancel and open the file again.');
    if (save && !(await writeNativeFile(store, bridge, 'save'))) return;
    changeFileSession({ prompt: null });
    await readNativeFile(store, bridge, prompt.action);
  });
}
/** Writes to the project's own file without asking or saying so. */
export async function autosaveFile(store: EditorStore): Promise<void> {
  const bridge = window.houseDesktop?.files;
  if (!bridge) return;
  const projectId = activeProjectId();
  try {
    await writeNativeFile(store, bridge, 'autosave');
  } catch (error) {
    changeFileSession({ problem: { projectId, kind: problemOf(error) } });
  }
}
/** One at a time. What went wrong is said once, and a save that failed stays in sight. */
async function attempt(action: FileAction, task: Task): Promise<void> {
  const bridge = window.houseDesktop?.files;
  if (!bridge || fileSession().busy) return;
  const projectId = activeProjectId();
  changeFileSession({ busy: true, message: '', failed: false });
  try {
    await task(bridge);
  } catch (error) {
    const message = failureText(action, error);
    changeFileSession({ failed: true, message });
    if (action === 'save')
      changeFileSession({ problem: { projectId, kind: problemOf(error) } });
    else notify(message);
  } finally {
    changeFileSession({ busy: false });
  }
}
/** Nothing is lost when another project is opened now. */
async function isKept(store: EditorStore): Promise<boolean> {
  const { autosave, localRecovery } = store.getState().preferences;
  const file = fileSession().files[activeProjectId()];
  if (!file)
    return (
      deviceSaving({
        keeps: localRecovery,
        autosave,
        pending: projectsUnsaved(),
        failed: storageError() !== '',
      }) === 'saved'
    );
  const dirty = (await fileDigest(fileSnapshot(store))) !== file.digest;
  const state = fileSaving({ file, dirty, autosave, failed: hasProblem() });
  if (state !== 'saving') return state === 'saved';
  // A change of the last moment is not in the file yet.
  await autosaveFile(store);
  return !hasProblem();
}
const hasProblem = (): boolean => fileSession().problem?.projectId === activeProjectId();
