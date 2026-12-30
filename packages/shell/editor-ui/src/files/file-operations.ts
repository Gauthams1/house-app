import { appSession } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import type { ProjectFileBridge } from '@house/desktop-bridge';
import { activeProjectId, projectsUnsaved } from '../projects/project-library';
import { storageError } from '../projects/recovery-storage';
import { performFileAction, readNativeFile, say, writeNativeFile } from './file-actions';
import { fileSession, changeFileSession } from './file-session';
import type { FileAction, FilePrompt } from './file-session';
import { fileDigest, fileSnapshot } from './file-snapshot';
import { deviceSaving, failureText, fileSaving, isRefused, problemOf } from './saving';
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
  const write = (): Promise<boolean> =>
    attempt('save', (bridge) => {
      assertSame(store, prompt);
      return writeNativeFile(store, bridge, 'save');
    });
  if (save && !(await write())) return;
  const { action } = prompt;
  if (action === 'close') {
    changeFileSession({ prompt: null });
    await window.houseDesktop?.files?.answerClosing?.('close');
    return;
  }
  await attempt(action, async (bridge) => {
    assertSame(store, prompt);
    changeFileSession({ prompt: null });
    await readNativeFile(store, bridge, action);
  });
}
/**
 * The window waits for an answer before it closes. The last change is written at once, and
 * only when that is not possible someone has to say what happens to it.
 */
export async function prepareToClose(store: EditorStore): Promise<void> {
  const answer = window.houseDesktop?.files?.answerClosing;
  if (!answer) return;
  // A drive that was away may be back: what could not be written gets one more try.
  if (store.getState().preferences.autosave) changeFileSession({ problem: null });
  changeFileSession({ message: '' });
  if (await isKept(store)) {
    await answer('close');
    return;
  }
  const projectId = activeProjectId();
  changeFileSession({
    prompt: { action: 'close', projectId, text: fileSnapshot(store) },
  });
  await answer('ask');
}
function assertSame(store: EditorStore, { projectId, text }: FilePrompt): void {
  if (projectId !== activeProjectId() || text !== fileSnapshot(store))
    throw new Error('Project changed. Cancel and open the file again.');
}
/** Writes to the project's own file without asking or saying so. */
export async function autosaveFile(store: EditorStore): Promise<void> {
  const bridge = window.houseDesktop?.files;
  if (!bridge) return;
  const projectId = activeProjectId();
  try {
    await writeNativeFile(store, bridge, 'autosave');
  } catch (error) {
    const message = failureText('save', error);
    changeFileSession({ message, problem: { projectId, kind: problemOf(error) } });
  }
}
/**
 * One at a time. What went wrong is said once, and a save that failed stays in sight. False
 * when the task did not do what it was asked for.
 */
async function attempt(action: FileAction, task: Task): Promise<boolean> {
  const bridge = window.houseDesktop?.files;
  if (!bridge || fileSession().busy) return false;
  const projectId = activeProjectId();
  changeFileSession({ busy: true, message: '', failed: false });
  try {
    return (await task(bridge)) !== false;
  } catch (error) {
    sayFailed(action, projectId, error);
    return false;
  } finally {
    changeFileSession({ busy: false });
  }
}
function sayFailed(action: FileAction, projectId: string, error: unknown): void {
  const message = failureText(action, error);
  changeFileSession({ failed: true, message });
  const stays = action === 'save' && !isRefused(error);
  if (stays) changeFileSession({ problem: { projectId, kind: problemOf(error) } });
  // Over the drawing there is an alert for a file that is behind. Settings has none.
  if (!stays || appSession().page === 'settings') say(message, true);
}
/** Nothing is lost when another project is opened now, or the window closes. */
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
