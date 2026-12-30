import { memo, useRef } from 'react';
import type { ReactElement } from 'react';
import type { SavedProject } from '../projects/project-library-storage';
import type { ShowDialog } from './home-dialog';
import { dayOf, floorLabel, isSample } from './project-facts';
import { ProjectMenu } from './ProjectMenu';
import { ProjectModel } from './ProjectModel';
import { useProjectMenu } from './useProjectMenu';
interface Props {
  project: SavedProject;
  open: (id: string) => void;
  show: ShowDialog;
}
/** A project on the shelf. Its floors lift while you point at it. */
export const ShelfProject = memo(function ShelfProject({
  project,
  open,
  show,
}: Props): ReactElement {
  const { file, id, updatedAt } = project;
  const { menu, onContextMenu, onKeyDown } = useProjectMenu();
  const label = useRef<HTMLSpanElement>(null);
  return (
    <li onContextMenu={onContextMenu}>
      <button
        type="button"
        className="home-tile"
        title={file.name}
        onKeyDown={onKeyDown}
        onClick={(): void => {
          open(id);
        }}
      >
        <span className="home-stand">
          <ProjectModel file={file} />
        </span>
        <span className="home-label" ref={label}>
          <span className="sr-only">Open </span>
          <b>{file.name}</b>
          <small>
            {floorLabel(file)} · {isSample(file) ? 'Sample' : dayOf(updatedAt)}
          </small>
        </span>
      </button>
      <ProjectMenu
        name={file.name}
        menu={menu}
        below={label}
        remove={(): void => {
          show({ kind: 'move', project });
        }}
      />
    </li>
  );
});
