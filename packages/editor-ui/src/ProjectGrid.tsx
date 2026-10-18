import { Input } from '@house/ui';
import { useState, useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { activeProjectId, libraryProjects, subscribeProjects } from './project-library';
import { useProjectOpening } from './useProjectOpening';
import { ProjectCard } from './ProjectCard';
import { ProjectTrash } from './ProjectTrash';
import { storageError } from './recovery-storage';
export function ProjectGrid({ onOpened }: { onOpened: () => void }): ReactElement {
  const projects = useSyncExternalStore(subscribeProjects, libraryProjects);
  const [query, setQuery] = useState('');
  const { open, message } = useProjectOpening(onOpened);
  const filtered = projects.filter(
    (p): boolean =>
      !p.deletedAt && p.file.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section aria-label="Projects">
      <div className="project-filter">
        <label>
          Search projects
          <Input
            type="search"
            value={query}
            onChange={(e): void => {
              setQuery(e.target.value);
            }}
          />
        </label>
        <small>
          {projects.filter((p): boolean => !p.deletedAt).length} saved projects
        </small>
      </div>
      <div className="projects-grid">
        {filtered.map((project): ReactElement => (
          <ProjectCard
            key={project.id}
            project={project}
            active={project.id === activeProjectId()}
            openProject={open}
          />
        ))}
      </div>
      {filtered.length === 0 && (
        <p>No projects here. Create a new project above or restore one from Trash.</p>
      )}
      <ProjectTrash projects={projects.filter((p): boolean => !!p.deletedAt)} />
      <output>{message || storageError()}</output>
    </section>
  );
}
