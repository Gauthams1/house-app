import { baselineDigest } from './file-baselines';
import type { EditorStore } from '@house/editor-state';
import { activeProjectId } from '../projects/project-library';
import { fileSession, changeFileSession } from './file-session';
import type { FileAction } from './file-session';
import { performFileAction, writeNativeFile, readNativeFile } from './file-actions';
import { fileDigest, fileSnapshot } from './file-snapshot';
export async function runFileOperation(
  store: EditorStore,
  action: FileAction,
): Promise<void> {
  const bridge = window.houseDesktop?.files;
  if (!bridge || fileSession().busy || fileSession().prompt) return;
  changeFileSession({ busy: true, message: '', failed: false });
  try {
    await checkOrPerform(store, action);
  } catch (error) {
    changeFileSession({
      failed: true,
      message: error instanceof Error ? error.message : 'File operation failed',
    });
  } finally {
    changeFileSession({ busy: false });
  }
}
async function checkOrPerform(store: EditorStore, action: FileAction): Promise<void> {
  const bridge = window.houseDesktop?.files;
  if (!bridge) return;
  const id = activeProjectId(),
    text = fileSnapshot(store);
  const info = fileSession().files[id];
  if (
    (action === 'open' || action === 'import') &&
    id &&
    (info?.digest ?? (await baselineDigest(id, text))) !== (await fileDigest(text))
  ) {
    changeFileSession({ prompt: { action, projectId: id, text } });
    return;
  }
  await performFileAction(store, bridge, action);
}
export async function resolveFilePrompt(
  store: EditorStore,
  save: boolean,
): Promise<void> {
  const prompt = fileSession().prompt,
    bridge = window.houseDesktop?.files;
  if (!prompt || !bridge || fileSession().busy) return;
  changeFileSession({ busy: true, message: '', failed: false });
  try {
    await finishPrompt(store, save);
  } catch (error) {
    changeFileSession({
      failed: true,
      message: error instanceof Error ? error.message : 'File operation failed',
    });
  } finally {
    changeFileSession({ busy: false });
  }
}
async function finishPrompt(store: EditorStore, save: boolean): Promise<void> {
  const prompt = fileSession().prompt,
    bridge = window.houseDesktop?.files;
  if (!prompt || !bridge) return;
  if (prompt.projectId !== activeProjectId() || prompt.text !== fileSnapshot(store))
    throw new Error('Project changed. Cancel and open the file again.');
  if (save && !(await writeNativeFile(store, bridge, 'save'))) return;
  changeFileSession({ prompt: null });
  await readNativeFile(store, bridge, prompt.action);
}
