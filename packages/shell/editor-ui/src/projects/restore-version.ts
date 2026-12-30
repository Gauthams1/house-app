import { houseReplaced, parseProject, versionRestored } from '@house/editor-state';
import type { EditorStore, RootState } from '@house/editor-state';
import { activeProjectId } from './project-library';
import { currentProject, projectIn } from './project-transfer';
import { keepVersion } from './recovery-storage';
import { versionName } from './versions';
import type { Version } from './versions';
interface Outcome {
  restored: boolean;
  message: string;
}
/**
 * Goes back to an earlier version as one step of the history, so that Undo takes it back.
 * What it replaces becomes a version too, because Undo ends when Home closes.
 */
export function restoreVersion(store: EditorStore, version: Version): Outcome {
  const before = store.getState().workspace;
  try {
    const file = parseProject(version.text);
    keepCurrent(store);
    store.dispatch(versionRestored({ file, name: versionName(version) }));
  } catch {
    const message = "This version can't be read. Your project was not changed.";
    return { restored: false, message };
  }
  return store.getState().workspace === before
    ? { restored: false, message: 'The project is already the same as this version.' }
    : { restored: true, message: 'Earlier version restored.' };
}
function keepCurrent(store: EditorStore): void {
  const { localRecovery, recoveryCount } = store.getState().preferences;
  if (localRecovery) keepVersion(activeProjectId(), currentProject(store), recoveryCount);
}
type Workspace = RootState['workspace'];
/** Another house stands there now, by a command or by Redo. Undo only shows it again. */
function isReplaced(before: Workspace, now: Workspace): boolean {
  const isUndo = now.future.length > before.future.length;
  return now.step === houseReplaced && now.elements !== before.elements && !isUndo;
}
/** Undo ends when Home closes, so a house that another one replaces stays as a version. */
export function keepReplacedHouses(store: EditorStore): void {
  let before = store.getState();
  store.subscribe((): void => {
    const now = store.getState();
    const { localRecovery, recoveryCount } = now.preferences;
    if (localRecovery && isReplaced(before.workspace, now.workspace))
      keepVersion(activeProjectId(), projectIn(before), recoveryCount);
    before = now;
  });
}
