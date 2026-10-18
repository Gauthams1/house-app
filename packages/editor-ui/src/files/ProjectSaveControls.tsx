import type { ReactElement } from 'react';
import { Icon, Button } from '@house/ui';
import { useWorkspace } from '@house/editor-react';
import { useNativeFiles } from './useNativeFiles';
export function ProjectSaveControls(): ReactElement {
  const files = useNativeFiles();
  const readOnly = useWorkspace().readOnly;
  const label = stateLabel(files);
  return (
    <div className="project-save-controls">
      <Button
        variant="default"
        disabled={files.busy || !files.id || readOnly}
        title={
          readOnly ? 'Read-only: use Save as or Export copy' : 'Save project · Cmd S'
        }
        onClick={(): void => {
          void files.run('save');
        }}
      >
        <Icon name="save" />
        Save
      </Button>
      <div className="project-save-status" role="status" title={files.info?.path}>
        <span>
          {label}
          {files.info ? ` · ${files.info.name}` : ''}
        </span>
        {files.message && <small>{files.message}</small>}
      </div>
    </div>
  );
}

function stateLabel(files: ReturnType<typeof useNativeFiles>): string {
  if (files.busy) return 'Working…';
  if (files.dirty) return 'Unsaved changes';
  return files.info ? 'Saved on disk' : 'Not saved to file';
}
