import { useRef } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { Button, ConfirmationDialog } from '@house/ui';
import { changeFileSession, fileSession } from './file-session';
import { resolveFilePrompt } from './file-operations';
import type { NativeFilesState } from './useNativeFiles';
async function cancelPrompt(): Promise<void> {
  const files = window.houseDesktop?.files;
  try {
    if (fileSession().prompt?.action === 'close') await files?.answerClosing?.('stay');
    else await files?.cancelPending?.();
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
  const said = files.busy ? 'Working…' : files.message;
  const verb = files.prompt?.action === 'close' ? 'close' : 'open';
  return (
    <ConfirmationDialog title="Save changes first?" close={close} initialFocus={cancel}>
      <p>This project has unsaved changes.</p>
      {said && <p role="alert">{said}</p>}
      <div className="dialog-actions">
        <Button variant="ghost" ref={cancel} disabled={files.busy} onClick={close}>
          Cancel
        </Button>
        <Button
          disabled={files.busy}
          onClick={(): void => {
            void resolveFilePrompt(store, false);
          }}
        >
          {verb === 'close' ? 'Close' : 'Open'} without saving
        </Button>
        <Button
          variant="default"
          disabled={files.busy || store.getState().workspace.readOnly}
          onClick={(): void => {
            void resolveFilePrompt(store, true);
          }}
        >
          Save and {verb}
        </Button>
      </div>
    </ConfirmationDialog>
  );
}
