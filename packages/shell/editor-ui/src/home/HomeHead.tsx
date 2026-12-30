import type { ReactElement, ReactNode } from 'react';
import { usePreferences } from '@house/editor-react';
import { Button, Icon } from '@house/ui';
import type { ShowDialog } from './home-dialog';
interface Props {
  count: number;
  /** How many projects match, while something is looked for. */
  matches: number | undefined;
  trashed: number;
  openFile: ReactNode;
  show: ShowDialog;
}
export function HomeHead({
  count,
  matches,
  trashed,
  openFile,
  show,
}: Props): ReactElement {
  const { localRecovery: saved } = usePreferences();
  return (
    <header className="home-head">
      <div>
        <h1>Your projects</h1>
        <p role="status">{countLabel(count, matches, saved)}</p>
      </div>
      <TrashButton count={trashed} show={show} />
      {openFile}
      <Button
        variant="outline"
        onClick={(): void => {
          show({ kind: 'new' });
        }}
      >
        <Icon name="add" />
        New project
      </Button>
    </header>
  );
}
/** Before the first project there is nothing to find, so the page offers models instead. */
export function FirstHead({
  trashed,
  openFile,
  show,
}: Pick<Props, 'trashed' | 'openFile' | 'show'>): ReactElement {
  return (
    <header className="home-head home-first-head">
      <h1>Start with a model</h1>
      {openFile}
      <TrashButton count={trashed} show={show} />
    </header>
  );
}
function TrashButton({ count, show }: Pick<Props, 'count' | 'show'>): ReactElement {
  return (
    <Button
      id="home-trash"
      variant="ghost"
      aria-haspopup="dialog"
      onClick={(): void => {
        show({ kind: 'trash' });
      }}
    >
      <Icon name="delete" />
      Trash · {count}
    </Button>
  );
}
function countLabel(count: number, matches: number | undefined, saved: boolean): string {
  const noun = count === 1 ? 'project' : 'projects';
  if (matches !== undefined)
    return `${String(matches)} of ${String(count)} ${noun} match`;
  return `${String(count)} ${noun} ${saved ? 'on this device' : 'this session'}`;
}
