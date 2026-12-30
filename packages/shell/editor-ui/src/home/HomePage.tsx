import { useState } from 'react';
import type { ReactElement } from 'react';
import { useProjectFiles } from '../projects/useProjectFiles';
import { useProjectOpening } from '../projects/useProjectOpening';
import type { HomeDialog } from './home-dialog';
import { HomeDialogs } from './HomeDialogs';
import { FirstHead, HomeHead } from './HomeHead';
import { HomeNotices } from './HomeNotices';
import { OpenFile } from './OpenFile';
import { OpenProject } from './OpenProject';
import { ProjectFind } from './ProjectFind';
import { ProjectShelf } from './ProjectShelf';
import { StartingModels } from './StartingModels';
import { namedLike, useSavedProjects } from './useSavedProjects';
import type { SavedProjects } from './useSavedProjects';
/** Every project is a model on the table, and the one you are working on is the largest. */
export function HomePage({ openProject }: { openProject: () => void }): ReactElement {
  const projects = useSavedProjects();
  const [query, setQuery] = useState('');
  const [dialog, show] = useState<HomeDialog | null>(null);
  const { open, message } = useProjectOpening(openProject);
  const files = useProjectFiles(openProject);
  const shared = { openFile: <OpenFile open={files.open} />, show };
  return (
    <main className="home" id="main-content">
      <ProjectFind query={query} change={setQuery} />
      <HomeNotices problems={[files.message, message]} />
      {projects.all.length === 0 ? (
        <>
          <FirstHead trashed={projects.trash.length} {...shared} />
          <StartingModels show={show} />
        </>
      ) : (
        <Projects {...{ projects, query, setQuery, open, ...shared }} />
      )}
      {dialog && (
        <HomeDialogs
          {...{ dialog, open, openProject, trash: projects.trash }}
          close={(): void => {
            show(null);
          }}
        />
      )}
    </main>
  );
}
interface ProjectsProps {
  projects: SavedProjects;
  query: string;
  setQuery: (query: string) => void;
  open: (id: string) => void;
  openFile: ReactElement;
  show: (dialog: HomeDialog) => void;
}
/** The open project stays where it is while you look for another one, until none is found. */
function Projects({ projects, query, setQuery, ...rest }: ProjectsProps): ReactElement {
  const { all, others, trash } = projects;
  const matches = query.trim() ? namedLike(all, query).length : undefined;
  const open = matches === 0 ? undefined : projects.open;
  return (
    <>
      <HomeHead
        {...{ matches, openFile: rest.openFile, show: rest.show }}
        count={all.length}
        trashed={trash.length}
      />
      <div className="home-table" data-open={open ? openAmong(others.length) : 'none'}>
        {open && <OpenProject project={open} open={rest.open} show={rest.show} />}
        <ProjectShelf
          projects={others}
          found={namedLike(others, query)}
          nothing={nothingFound(query.trim(), matches)}
          open={rest.open}
          show={rest.show}
          clear={(): void => {
            setQuery('');
          }}
        />
      </div>
    </>
  );
}
const openAmong = (others: number): string => (others ? 'among others' : 'alone');
function nothingFound(
  query: string,
  matches: number | undefined,
): { title: string; text: string } | undefined {
  if (matches === undefined) return undefined;
  return matches === 0
    ? {
        title: 'No matching projects',
        text: `No project names match “${query}”. Try another name.`,
      }
    : {
        title: 'No other projects match',
        text: `Only the open project has “${query}” in its name.`,
      };
}
