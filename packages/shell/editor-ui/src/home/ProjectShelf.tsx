import { useMemo } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { EmptyPlot } from '@house/plan-view';
import { Button } from '@house/ui';
import type { SavedProject } from '../projects/project-library-storage';
import type { ShowDialog } from './home-dialog';
import { LIFT, shelfSize } from './shelf-scale';
import { ShelfProject } from './ShelfProject';
interface Props {
  /** Decide the scale, so it stays the same while you look for one of them. */
  projects: SavedProject[];
  found: SavedProject[];
  /** What to say when none is found; undefined while nothing is looked for. */
  nothing: { title: string; text: string } | undefined;
  open: (id: string) => void;
  show: ShowDialog;
  clear: () => void;
}
/** The other projects side by side at one scale. */
export function ProjectShelf(props: Props): ReactElement {
  const { projects, found, nothing, open, show, clear } = props;
  const size = useMemo(() => shelfSize(projects.map((p) => p.file)), [projects]);
  const scale = { '--widest': size.width, '--tallest': size.height, '--lift': LIFT };
  return (
    <section
      className="home-shelf"
      aria-label="Projects"
      data-few={projects.length <= 5}
      style={scale as CSSProperties}
    >
      {found.length > 0 && <ScaleBar />}
      <ul>
        {found.map((project) => (
          <ShelfProject key={project.id} {...{ project, open, show }} />
        ))}
        {!nothing && <NewPlace show={show} />}
      </ul>
      {nothing && found.length === 0 && (
        <div className="home-nothing">
          <h2>{nothing.title}</h2>
          <p>{nothing.text}</p>
          <Button variant="outline" onClick={clear}>
            Clear search
          </Button>
        </div>
      )}
    </section>
  );
}
function ScaleBar(): ReactElement {
  const feet = usePreferences().units === 'ft';
  const metres = { '--metres': feet ? 9.144 : 10 } as CSSProperties;
  return (
    <p className="home-scale" aria-hidden="true">
      <i style={metres} />
      {feet ? '30 ft' : '10 m'}
    </p>
  );
}
function NewPlace({ show }: Pick<Props, 'show'>): ReactElement {
  return (
    <li>
      <button
        type="button"
        className="home-tile"
        onClick={(): void => {
          show({ kind: 'new' });
        }}
      >
        <span className="home-stand">
          <EmptyPlot add />
        </span>
        <span className="home-label">
          <b>New project</b>
        </span>
      </button>
    </li>
  );
}
