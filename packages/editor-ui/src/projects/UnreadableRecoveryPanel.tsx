import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { unreadableRecovery } from './unreadable-recovery';
import { downloadFile } from './project-transfer';
export function UnreadableRecoveryPanel(): ReactElement | null {
  const raw = unreadableRecovery();
  if (!raw) return null;
  return (
    <div className="settings-control">
      <p role="alert">
        Unreadable recovery data is preserved. Import a valid project to resume autosave.
      </p>
      <Button
        type="button"
        onClick={(): void => {
          downloadFile('house-unreadable-recovery.txt', raw, 'text/plain');
        }}
      >
        Download unreadable recovery
      </Button>
    </div>
  );
}
