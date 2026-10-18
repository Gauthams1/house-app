import { Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { SavedProject } from './project-library-storage';
import { ProjectTrashDialog } from './ProjectTrashDialog';
interface Props {
  project: SavedProject;
  active: boolean;
  openProject: (id: string) => void;
}
export function ProjectCardActions({
  project,
  active,
  openProject,
}: Props): ReactElement {
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <Button
        type="button"
        aria-label={'Delete project ' + project.file.name}
        onClick={(): void => {
          setDeleting(true);
        }}
      >
        Delete project
      </Button>
      <Button
        type="button"
        className={active ? 'primary' : ''}
        aria-label={'Open ' + project.file.name}
        onClick={(): void => {
          openProject(project.id);
        }}
      >
        Open
      </Button>
      {deleting && (
        <ProjectTrashDialog
          project={project}
          close={(): void => {
            setDeleting(false);
          }}
        />
      )}
    </>
  );
}
