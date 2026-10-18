import { useRef } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { Button, ConfirmationDialog } from '@house/ui';
import { changeFileSession } from './file-session';
import { resolveFilePrompt } from './file-operations';
import type { NativeFilesState } from './useNativeFiles';
async function cancelPrompt(): Promise<void> {
  try {
    await window.houseDesktop?.files?.cancelPending?.();
  } finally {
    changeFileSession({ prompt: null });
  }
}
export function FileSwitchPrompt({ files }: { files: NativeFilesState }): ReactElement {
  const cancel = useRef<HTMLButtonElement>(null);
  const store = useStore<RootState>();
  const close = (): void => {
    if (!files.busy)
      void cancelPrompt().catch(() => {
        changeFileSession({ message: 'Pending file request canceled locally.' });
      });
  };
  return (
    <ConfirmationDialog
      title="Save before opening another project?"
      close={close}
      initialFocus={cancel}
    >
      <p>
        Current project has unsaved changes. Save first, continue without saving, or
        cancel.
      </p>
      <p>
        Canceling or choosing an invalid file keeps the current drawing. Import creates a
        separate project.
      </p>
      <div className="project-file-prompt-actions">
        <Button ref={cancel} disabled={files.busy} onClick={close}>
          Cancel
        </Button>
        <Button
          disabled={files.busy}
          onClick={(): void => {
            void resolveFilePrompt(store, false);
          }}
        >
          Continue without saving
        </Button>
        <Button
          variant="default"
          disabled={files.busy || store.getState().workspace.readOnly}
          onClick={(): void => {
            void resolveFilePrompt(store, true);
          }}
        >
          Save first
        </Button>
      </div>
      <p role="status">{files.busy ? 'Working…' : files.message}</p>
    </ConfirmationDialog>
  );
}
