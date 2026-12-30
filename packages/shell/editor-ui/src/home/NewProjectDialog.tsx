import { useRef, useState } from 'react';
import type { ReactElement, SyntheticEvent } from 'react';
import { useStore } from 'react-redux';
import { usePreferences } from '@house/editor-react';
import type { RootState } from '@house/editor-state';
import { Button, ConfirmationDialog, Input } from '@house/ui';
import { activeProjectId } from '../projects/project-library';
import { LibraryError, shownText } from '../projects/project-library-storage';
import { loadProject } from '../projects/project-transfer';
import { longestName, startingProject } from '../projects/starting-project';
import { StartingModelChoice } from './StartingModels';
interface Props {
  model?: string | undefined;
  close: () => void;
  /** Runs once the new project is the open one. */
  created: () => void;
}
export function NewProjectDialog({
  model = 'defaults',
  close,
  created,
}: Props): ReactElement {
  const [kind, setKind] = useState(model);
  const field = useRef<HTMLInputElement>(null);
  const { create, message } = useProjectCreation(created);
  function submit(event: SyntheticEvent): void {
    event.preventDefault();
    if (!create(field.current?.value ?? '', kind)) field.current?.focus();
  }
  return (
    <ConfirmationDialog
      title="New project"
      className="new-project"
      close={close}
      initialFocus={field}
    >
      <form noValidate onSubmit={submit}>
        <StartingModelChoice chosen={kind} choose={setKind} />
        <label className="new-project-name">
          Project name
          <Input
            ref={field}
            defaultValue="Untitled house"
            maxLength={longestName}
            aria-invalid={message !== ''}
            aria-describedby="new-project-note"
            onFocus={(event): void => {
              event.target.select();
            }}
          />
        </label>
        <p id="new-project-note">
          {message ? <Problem text={message} /> : <SavedFirst />}
        </p>
        <div className="dialog-actions">
          <Button type="button" variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="default">
            Create project
          </Button>
        </div>
      </form>
    </ConfirmationDialog>
  );
}
function Problem({ text }: { text: string }): ReactElement {
  return (
    <span role="alert" className="danger">
      {text}
    </span>
  );
}
function SavedFirst(): ReactElement | null {
  const { localRecovery } = usePreferences();
  if (!localRecovery)
    return <>Saving is off, so projects are lost when you close or reload Home.</>;
  return activeProjectId() ? <>Your current project is saved first.</> : null;
}
function useProjectCreation(created: () => void): {
  create: (name: string, kind: string) => boolean;
  message: string;
} {
  const store = useStore<RootState>();
  const [message, setMessage] = useState('');
  function create(name: string, kind: string): boolean {
    try {
      const { preferences } = store.getState();
      if (preferences.role === 'reviewer')
        throw new LibraryError('Reviewers cannot create projects.');
      if (!name.trim()) throw new LibraryError('Enter a project name.');
      const file = startingProject(name.trim(), kind, preferences);
      loadProject(store, JSON.stringify(file));
      created();
      return true;
    } catch (error) {
      setMessage(shownText(error, 'Could not create the project.'));
      return false;
    }
  }
  return { create, message };
}
