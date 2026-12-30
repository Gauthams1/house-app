import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { unreadableRecovery } from './unreadable-recovery';
import { downloadFile } from './project-transfer';
/** Shown while Home holds saved data that it cannot read: a project or the whole library. */
export function UnreadableRecoveryPanel(): ReactElement | null {
  const raw = unreadableRecovery();
  if (!raw) return null;
  return (
    <div className="settings-warning" role="alert">
      <strong>Saved data can't be read</strong>
      <p>Home has kept the unreadable data. Import a project file to resume autosave.</p>
      <Button
        type="button"
        onClick={(): void => {
          downloadFile('home-unreadable-data.txt', raw, 'text/plain');
        }}
      >
        Save a copy of the data
      </Button>
    </div>
  );
}
