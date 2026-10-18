import { useRef } from 'react';
import type { ReactElement } from 'react';
import { ConfirmationDialog, Button } from '@house/ui';
import { activeProjectId } from './project-library';
import { useProjectTrash } from './useProjectTrash';
import type { SavedProject } from './project-library-storage';
interface Props {
  project: SavedProject;
  restore?: boolean;
  close: () => void;
}
export function ProjectTrashDialog({
  project,
  restore = false,
  close,
}: Props): ReactElement {
  const cancel = useRef<HTMLButtonElement>(null);
  const { confirm, message } = useProjectTrash(project, restore, close);
  return (
    <ConfirmationDialog
      title={restore ? 'Restore project?' : 'Delete project?'}
      close={close}
      initialFocus={cancel}
    >
      <p>
        {restore ? 'Restore' : 'Move'} <strong>{project.file.name}</strong>
        {restore ? ' to Projects?' : ' to Trash?'}
      </p>
      <p>
        {restore
          ? 'The project returns to the list. Choose Open to resume it.'
          : 'The complete drawing stays in Trash and can be restored. Exported files and source assets stay untouched.'}
      </p>
      {!restore && activeProjectId() === project.id && (
        <p>
          This is the current project. Its drawing will close. No other project opens
          automatically.
        </p>
      )}
      <Button type="button" ref={cancel} onClick={close}>
        Cancel
      </Button>
      <Button type="button" onClick={confirm}>
        {restore ? 'Restore project' : 'Move to Trash'}
      </Button>
      <p role="alert">{message}</p>
    </ConfirmationDialog>
  );
}
