import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { useProjectFiles } from '../projects/useProjectFiles';
export function RecoverySaveControls(): ReactElement {
  const preferences = usePreferences(),
    files = useProjectFiles();
  return (
    <>
      <Button
        variant="default"
        className="primary"
        onClick={files.save}
        disabled={!preferences.localRecovery}
      >
        Save recovery
      </Button>
      <small role="status">
        {files.message ||
          (preferences.autosave && preferences.localRecovery
            ? 'Autosave on'
            : 'Manual recovery')}
      </small>
    </>
  );
}
