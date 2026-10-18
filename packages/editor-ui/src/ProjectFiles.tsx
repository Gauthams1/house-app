import { ProjectBackupLink } from './ProjectBackupLink';
import { UnreadableRecoveryPanel } from './UnreadableRecoveryPanel';
import { ConfirmAction, Button } from '@house/ui';
import { ProjectFileImport } from './ProjectFileImport';
import { NativeProjectControls } from './NativeProjectControls';
import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { useProjectFiles } from './useProjectFiles';
export function ProjectFiles({ onOpened }: { onOpened?: () => void } = {}): ReactElement {
  const localRecovery = usePreferences().localRecovery;
  const files = useProjectFiles(onOpened);
  return (
    <div className="settings-control">
      <UnreadableRecoveryPanel />
      <NativeProjectControls />
      <Button type="button" disabled={!localRecovery} onClick={files.save}>
        Save on this device
      </Button>
      <ProjectBackupLink />
      <ProjectFileImport open={files.open} />
      <ConfirmAction
        label="Restore previous checkpoint"
        message="Restore this project's most recent recovery checkpoint? Save a backup before continuing."
        accept={files.restore}
      />
      <p role="status">{files.message}</p>
      <small>
        {localRecovery
          ? 'Importing adds a separate project and preserves your current drawing. Recovery checkpoints belong to each project.'
          : 'Enable local recovery in Privacy to save on this device, or save a native file or portable backup.'}
      </small>
    </div>
  );
}
