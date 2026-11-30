import { Icon } from '@house/ui';
import type { ReactElement } from 'react';
import type { ProjectFile } from '@house/project-model';
export function ProjectCardMeta({ file }: { file: ProjectFile }): ReactElement {
  const levels = file.building?.levels;
  const count = levels?.length ?? 1;
  return (
    <>
      <div className="project-stats">
        <span>
          <Icon name="floor" />
          {count} {count === 1 ? 'level' : 'levels'}
        </span>
        <span>
          <Icon name="group" />
          {file.elements.length} {file.elements.length === 1 ? 'element' : 'elements'}
        </span>
      </div>
      <p className="project-levels">
        {levels?.map((l) => l.name).join(' · ') ?? 'Ground floor'}
      </p>
    </>
  );
}
export function ProjectEdited({ timestamp }: { timestamp: number }): ReactElement {
  const date = new Date(timestamp);
  return (
    <time dateTime={date.toISOString()} title={date.toLocaleString()}>
      Edited{' '}
      {date.toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}
    </time>
  );
}
