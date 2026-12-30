import { useState, useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { activeProjectId, libraryProjects, subscribeProjects } from './project-library';
import { useProjectOpening } from './useProjectOpening';
import { ProjectCard } from './ProjectCard';
import { ProjectTrash } from './ProjectTrash';
import { storageError } from './recovery-storage';
import { ProjectSearch } from '../home/ProjectSearch';
import { ProjectEmpty } from '../home/ProjectEmpty';
export function ProjectGrid({ onOpened }: { onOpened: () => void }): ReactElement {
  const projects = useSyncExternalStore(subscribeProjects, libraryProjects);
  const [query, setQuery] = useState('');
  const { open, message } = useProjectOpening(onOpened);
  const saved = projects.filter((p) => !p.deletedAt);
  const filtered = saved
    .filter((p) => p.file.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <section className="project-library" aria-label="Projects">
      <ProjectSearch
        query={query}
        shown={filtered.length}
        count={saved.length}
        change={setQuery}
      />
      <div className="projects-grid">
        {filtered.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            active={project.id === activeProjectId()}
            openProject={open}
          />
        ))}
      </div>
      {filtered.length === 0 && (
        <ProjectEmpty
          query={query}
          clear={(): void => {
            setQuery('');
          }}
        />
      )}
      <ProjectTrash projects={projects.filter((p) => !!p.deletedAt)} />
      <output className="project-library-message">{message || storageError()}</output>
    </section>
  );
}
