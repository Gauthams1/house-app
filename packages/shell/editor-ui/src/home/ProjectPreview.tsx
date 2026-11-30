import { Icon } from '@house/ui';
import type { ReactElement } from 'react';
import type { ProjectFile } from '@house/project-model';
import { PlanSnapshot } from '@house/plan-view';
export function ProjectPreview({
  file,
  active,
}: {
  file: ProjectFile;
  active: boolean;
}): ReactElement {
  return (
    <div className="project-preview">
      <div className="project-preview-heading">
        <span>
          <Icon name="plan" />
          Ground floor
        </span>
        {active && <span className="project-current">Current project</span>}
      </div>
      {file.elements.length ? (
        <PlanSnapshot file={file} />
      ) : (
        <div className="project-preview-empty">
          <Icon name="plan" />
          <span>No geometry yet</span>
        </div>
      )}
    </div>
  );
}
