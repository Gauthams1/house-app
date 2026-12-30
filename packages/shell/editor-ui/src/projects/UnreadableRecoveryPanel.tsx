import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { unreadableData, unreadableRecovery } from './unreadable-recovery';
import { downloadFile } from './project-transfer';
/** Shown while Home holds saved data that it cannot read: a project or the whole library. */
export function UnreadableRecoveryPanel(): ReactElement | null {
  const raw = unreadableRecovery();
  if (!raw) return null;
  return (
    <div className="settings-warning" role="alert">
      <strong>Saved data can't be read</strong>
      <p>
        Home has kept the unreadable data.
        {unreadableData() && ' Open a project file or start a new project to save again.'}
      </p>
      <SaveUnreadable text={raw} />
    </div>
  );
}
/** Puts the data into a file, for someone who can repair it. */
export function SaveUnreadable({ text }: { text: string }): ReactElement {
  const [failed, setFailed] = useState(false);
  const save = (): void => {
    setFailed(false);
    downloadFile('home-unreadable-data.txt', text, 'text/plain').catch(() => {
      setFailed(true);
    });
  };
  return (
    <>
      {failed && (
        <span>
          The file couldn&rsquo;t be saved. Try again, or choose another folder.
        </span>
      )}
      <Button type="button" variant="outline" onClick={save}>
        Save a copy of the data
      </Button>
    </>
  );
}
