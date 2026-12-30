import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Button, ConfirmationDialog } from '@house/ui';
import { activeProjectId } from '../projects/project-library';
import type { SavedProject } from '../projects/project-library-storage';
import { useProjectTrash } from '../projects/useProjectTrash';
interface Props {
  project: SavedProject;
  close: () => void;
}
export function MoveToTrash({ project, close }: Props): ReactElement {
  const cancel = useRef<HTMLButtonElement>(null);
  const { change, message } = useProjectTrash();
  function move(): void {
    if (!change(project.id, true)) return;
    close();
    // The project's own button is gone, so go on from the place it went to.
    requestAnimationFrame(() => document.getElementById('home-trash')?.focus());
  }
  return (
    <ConfirmationDialog
      title={`Move ${project.file.name} to Trash?`}
      close={close}
      initialFocus={cancel}
    >
      {activeProjectId() === project.id && <p>This project is open and will close.</p>}
      <p>
        You can restore it from Trash. Exported and source files aren&rsquo;t affected.
      </p>
      {message && (
        <p role="alert" className="danger">
          {message}
        </p>
      )}
      <div className="dialog-actions">
        <Button type="button" variant="ghost" ref={cancel} onClick={close}>
          Cancel
        </Button>
        <Button type="button" variant="destructive" onClick={move}>
          Move to Trash
        </Button>
      </div>
    </ConfirmationDialog>
  );
}
