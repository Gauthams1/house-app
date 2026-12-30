import { useRef } from 'react';
import type { ReactElement } from 'react';
import { notify, useEditorStore, usePreferences } from '@house/editor-react';
import { Button, ConfirmationDialog } from '@house/ui';
import { restoreVersion } from '../projects/restore-version';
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
            const { restored, message } = restoreVersion(store, version);
            notify(message, { undo: restored });
            close();
          }}
        >
          Restore
        </Button>
      </div>
    </ConfirmationDialog>
  );
}
