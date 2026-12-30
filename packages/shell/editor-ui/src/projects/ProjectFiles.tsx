import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { Button } from '@house/ui';
import { NativeFileActions } from '../files/NativeFileActions';
import { ProjectFileImport } from './ProjectFileImport';
import { UnreadableRecoveryPanel } from './UnreadableRecoveryPanel';
import { useProjectFiles } from './useProjectFiles';
/** Everything that moves a project between Home and a file. */
export function ProjectFiles({ onOpened }: { onOpened?: () => void } = {}): ReactElement {
  const { localRecovery } = usePreferences();
  const files = useProjectFiles(onOpened);
  // Home for macOS imports and saves copies with its own buttons.
  const native = Boolean(window.houseDesktop?.files);
  return (
    <div className="project-files">
      <UnreadableRecoveryPanel />
      {native && <NativeFileActions />}
      <div className="project-files-line">
        <Button type="button" disabled={!localRecovery} onClick={files.save}>
          Save on this device
        </Button>
        {!native && (
          <>
            <Button type="button" onClick={files.backup}>
              Save a copy
            </Button>
            <ProjectFileImport open={files.open} />
          </>
        )}
      </div>
      {files.message && <p role="status">{files.message}</p>}
      {!native && (
        <small>Importing adds a new project and leaves this one unchanged.</small>
      )}
    </div>
  );
}
