import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button, ConfirmationDialog } from '@house/ui';
import type { SavedProject } from '../projects/project-library-storage';
import { useProjectTrash } from '../projects/useProjectTrash';
import { ProjectModel } from './ProjectModel';
interface Props {
  trash: SavedProject[];
  open: (id: string) => void;
  close: () => void;
}
/** Restoring acts at once. The row stays, so you can open what you brought back. */
export function TrashDialog({ trash, open, close }: Props): ReactElement {
  const [listed] = useState(trash);
  const { change, message } = useProjectTrash();
  return (
    <ConfirmationDialog title="Trash" className="home-trash-dialog" close={close}>
      <p>
        {listed.length ? 'Projects stay here until you restore them.' : 'Trash is empty.'}
      </p>
      <ul>
        {listed.map(({ id, file }) => (
          <li key={id}>
            <span className="home-fit">
              <ProjectModel file={file} />
            </span>
            <strong>{file.name}</strong>
            {trash.some((p) => p.id === id) ? (
              <Button
                variant="outline"
                aria-label={`Restore project ${file.name}`}
                onClick={(): void => {
                  change(id, false);
                }}
              >
                Restore project
              </Button>
            ) : (
              <Restored
                name={file.name}
                open={(): void => {
                  open(id);
                }}
              />
            )}
          </li>
        ))}
      </ul>
      {message && (
        <p role="alert" className="danger">
          {message}
        </p>
      )}
    </ConfirmationDialog>
  );
}
const focusWhenShown = (button: HTMLButtonElement | null): void => {
  button?.focus();
};
function Restored({ name, open }: { name: string; open: () => void }): ReactElement {
  return (
    <>
      <span role="status">Restored</span>
      <Button
        ref={focusWhenShown}
        variant="outline"
        aria-label={`Open ${name}`}
        onClick={open}
      >
        Open
      </Button>
    </>
  );
}
