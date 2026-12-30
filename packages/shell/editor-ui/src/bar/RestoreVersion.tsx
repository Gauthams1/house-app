import { useRef } from 'react';
import type { ReactElement } from 'react';
import { notify, useEditorStore, usePreferences } from '@house/editor-react';
import { parseProject, versionRestored } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { Button, ConfirmationDialog } from '@house/ui';
import { versionName } from '../projects/versions';
import type { Version } from '../projects/versions';
interface Props {
  version: Version;
  close: () => void;
}
export function RestoreVersion({ version, close }: Props): ReactElement {
  const store = useEditorStore();
  const { projectName } = usePreferences();
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <ConfirmationDialog
      title="Restore this earlier version?"
      close={close}
      initialFocus={cancel}
    >
      <p>
        <b>{versionName(version)}</b>
      </p>
      <p>{projectName} goes back to this version. Undo brings the current one back.</p>
      <div className="dialog-actions">
        <Button ref={cancel} variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button
          variant="default"
          onClick={(): void => {
            restore(store, version);
            close();
          }}
        >
          Restore
        </Button>
      </div>
    </ConfirmationDialog>
  );
}
/** One step of the history like any other, so that Undo takes it back. */
function restore(store: EditorStore, version: Version): void {
  const before = store.getState().workspace;
  try {
    const file = parseProject(version.text);
    store.dispatch(versionRestored({ file, name: versionName(version) }));
  } catch {
    notify("This version can't be read. Your project was not changed.");
    return;
  }
  if (store.getState().workspace === before)
    notify('The project is already the same as this version.');
  else notify('Earlier version restored.', { undo: true });
}
