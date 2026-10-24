import { Card } from '@house/ui';
import type { ReactElement } from 'react';
import { ProjectCardActions } from './ProjectCardActions';
import type { SavedProject } from './project-library-storage';
import { ProjectPreview } from '../home/ProjectPreview';
import { ProjectCardMeta, ProjectEdited } from '../home/ProjectCardMeta';
interface Props {
  project: SavedProject;
  active: boolean;
  openProject: (id: string) => void;
}
export function ProjectCard({ project, active, openProject }: Props): ReactElement {
  return (
    <Card className="project-card" aria-label={project.file.name} data-active={active}>
      <ProjectPreview file={project.file} active={active} />
      <div className="project-card-content">
        <small className="eyebrow">Residential project</small>
        <h3>{project.file.name}</h3>
        <ProjectCardMeta file={project.file} />
        <div className="project-card-footer">
          <ProjectEdited timestamp={project.updatedAt} />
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
