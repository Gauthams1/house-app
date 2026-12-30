import type { ReactElement } from 'react';
import type { SavedProject } from '../projects/project-library-storage';
import type { HomeDialog } from './home-dialog';
import { MoveToTrash } from './MoveToTrash';
import { NewProjectDialog } from './NewProjectDialog';
import { TrashDialog } from './TrashDialog';
interface Props {
  dialog: HomeDialog;
  trash: SavedProject[];
  open: (id: string) => void;
  openProject: () => void;
  close: () => void;
}
export function HomeDialogs({
  dialog,
  trash,
  open,
  openProject,
  close,
}: Props): ReactElement {
  if (dialog.kind === 'new')
    return <NewProjectDialog model={dialog.model} close={close} created={openProject} />;
  if (dialog.kind === 'trash')
    return <TrashDialog trash={trash} open={open} close={close} />;
  return <MoveToTrash project={dialog.project} close={close} />;
}
