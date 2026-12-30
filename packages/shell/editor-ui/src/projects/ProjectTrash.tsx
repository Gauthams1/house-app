import { Button, Disclosure, Icon } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { SavedProject } from './project-library-storage';
import { ProjectTrashDialog } from './ProjectTrashDialog';
export function ProjectTrash({ projects }: { projects: SavedProject[] }): ReactElement {
  const [restoring, setRestoring] = useState<SavedProject | null>(null);
  return (
    <Disclosure
      className="project-trash"
      summary={
        <>
          <Icon name="delete" />
          Trash <span className="trash-count">{projects.length}</span>
        </>
      }
    >
      <p>Deleted projects remain here until you restore them.</p>
      {projects.map((project): ReactElement => (
        <article key={project.id} aria-label={'Deleted ' + project.file.name}>
          <strong>{project.file.name}</strong>
          <Button
            type="button"
            aria-label={'Restore project ' + project.file.name}
            onClick={(): void => {
              setRestoring(project);
            }}
          >
            Restore project
          </Button>
        </article>
      ))}
      {projects.length === 0 && <p>Trash is empty.</p>}
      {restoring && (
        <ProjectTrashDialog
          project={restoring}
          restore
          close={(): void => {
            setRestoring(null);
          }}
        />
      )}
    </Disclosure>
  );
}
