import type { ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { Button, Icon } from '@house/ui';
import type { SavedProject } from '../projects/project-library-storage';
import type { ShowDialog } from './home-dialog';
import { dayOf, fitsCorner, floorLabel, isSample, plotLabel } from './project-facts';
import { ProjectMenu } from './ProjectMenu';
import { ProjectModel } from './ProjectModel';
import { useProjectMenu } from './useProjectMenu';
interface Props {
  project: SavedProject;
  open: (id: string) => void;
  show: ShowDialog;
}
/** The project you are working on: its whole plot, as large as the window allows. */
export function OpenProject({ project, open, show }: Props): ReactElement {
  const { file, id, updatedAt } = project;
  const { units } = usePreferences();
  const { menu, onContextMenu, onKeyDown } = useProjectMenu();
  const proceed = (): void => {
    open(id);
  };
  const sample = isSample(file);
  const edited = sample ? 'Sample' : `Edited ${dayOf(updatedAt)}`;
  const facts = [floorLabel(file), plotLabel(file, units), edited];
  return (
    <article className="home-open" onContextMenu={onContextMenu}>
      {/* For the mouse only: the button below does the same. */}
      <button
        type="button"
        className="home-fit"
        tabIndex={-1}
        aria-hidden="true"
        onClick={proceed}
      >
        <ProjectModel file={file} site detailed />
      </button>
      <div className="home-title" data-nested={fitsCorner(file)}>
        <h2 title={file.name}>{file.name}</h2>
        <p title={new Date(updatedAt).toLocaleString()}>
          {facts.filter(Boolean).join(' · ')}
        </p>
        <div>
          <Button variant="default" size="lg" onKeyDown={onKeyDown} onClick={proceed}>
            {sample ? 'Open' : 'Continue'}
            <span className="sr-only"> {file.name}</span>
            <Icon name="arrow-right" />
          </Button>
          <ProjectMenu
            name={file.name}
            menu={menu}
            remove={(): void => {
              show({ kind: 'move', project });
            }}
          />
        </div>
      </div>
    </article>
  );
}
