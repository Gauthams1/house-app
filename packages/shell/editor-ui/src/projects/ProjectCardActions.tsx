import { Button, Icon } from '@house/ui';
import { ProjectMenu } from '../home/ProjectMenu';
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
    <div className="project-card-actions">
      <ProjectMenu
        name={project.file.name}
        remove={(): void => {
          setDeleting(true);
        }}
      />
      <Button
        type="button"
        variant={active ? 'default' : 'outline'}
        className={active ? 'primary' : ''}
        aria-label={`${active ? 'Continue' : 'Open'} ${project.file.name}`}
        onClick={(): void => {
          openProject(project.id);
        }}
      >
        {active ? 'Continue' : 'Open'}
        <Icon name="open" />
      </Button>
      {deleting && (
        <ProjectTrashDialog
          project={project}
          close={(): void => {
            setDeleting(false);
          }}
        />
      )}
    </div>
  );
}
