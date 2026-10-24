import { Button } from '@house/ui';
import type { ReactElement, RefObject } from 'react';
interface Props {
  restore: boolean;
  cancel: RefObject<HTMLButtonElement | null>;
  close: () => void;
  confirm: () => void;
}
export function ProjectTrashActions({
  restore,
  cancel,
  close,
  confirm,
}: Props): ReactElement {
  return (
    <div className="project-dialog-actions">
      <Button type="button" ref={cancel} onClick={close}>
        Cancel
      </Button>
      <Button
        type="button"
        variant={restore ? 'default' : 'destructive'}
        onClick={confirm}
      >
        {restore ? 'Restore project' : 'Move to Trash'}
      </Button>
    </div>
  );
}
