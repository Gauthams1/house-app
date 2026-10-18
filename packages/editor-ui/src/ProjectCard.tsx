import { Card } from '@house/ui';
import type { ReactElement } from 'react';
import { ProjectCardActions } from './ProjectCardActions';
import type { SavedProject } from './project-library-storage';
import { PlanSnapshot } from './PlanSnapshot';
interface Props {
  project: SavedProject;
  active: boolean;
  openProject: (id: string) => void;
}
export function ProjectCard({ project, active, openProject }: Props): ReactElement {
  const file = project.file;
  const levels = file.building?.levels;
  return (
    <Card className="project-card" aria-label={file.name}>
      <div className="project-preview">
        <PlanSnapshot file={file} />
      </div>
      <div className="project-card-content">
        <small className="eyebrow">{active ? 'Current project' : 'Residential'}</small>
        <h2>{file.name}</h2>
        <p>
          {levels?.length ?? 1} levels · {file.elements.length} elements
        </p>
        <p className="project-levels">
          {levels?.map((l): string => l.name).join(' / ') ?? 'Ground floor'}
        </p>
        <div className="project-card-footer">
          <time dateTime={new Date(project.updatedAt).toISOString()}>
            Updated {new Date(project.updatedAt).toLocaleString()}
          </time>
          <ProjectCardActions
            project={project}
            active={active}
            openProject={openProject}
          />
        </div>
      </div>
    </Card>
  );
}
