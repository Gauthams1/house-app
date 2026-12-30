import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import {
  changeAppSession,
  useEditorDispatch,
  useEditorStore,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import type { AppSession } from '@house/editor-react';
import { editRedone, editUndone } from '@house/editor-state';
import { focusSoon } from '@house/panel-system';
import { Button, ChoiceGroup, Icon, IconButton } from '@house/ui';
import { FindButton } from '../find/FindButton';
import { useFileKeys } from '../files/useFileEvents';
import { useSaving } from '../files/useSaving';
import type { Saving } from '../files/useSaving';
import { chooseImport } from '../files/import-file';
import { HistoryButton } from './HistoryButton';
import { ProjectMenu } from './ProjectMenu';
import './design-bar.css';
const views = [
  { id: 'plan' as const, label: 'Plan', title: 'Plan (P)' },
  { id: '3d' as const, label: '3D', title: '3D view (3)' },
];
/** What the Design page puts into the app bar: the project, the drawing and its changes. */
export function DesignBar({ view }: { view: AppSession['view'] }): ReactElement {
  const store = useEditorStore();
  const saving = useSaving();
  const { readOnly, past } = useWorkspace();
  const [history, showHistory] = useState(false);
  useProjectTitle();
  useFileKeys({
    '⌘s': saving.save,
    '⇧⌘s': saving.saveCopy,
    '⌘o': () => {
      chooseImport(store);
    },
  });
  return (
    <>
      <ProjectMenu
        saving={saving}
        restore={(): void => {
          showHistory(true);
        }}
      />
      <ChoiceGroup
        label="Drawing"
        value={view}
        options={views}
        change={(next): void => {
          changeAppSession({ view: next });
        }}
      />
      <span className="bar-gap" />
      <FindButton />
      {readOnly ? (
        <span className="view-only" title="Reviewers can't change the model.">
          <Icon name="lock" />
          View only
        </span>
      ) : (
        <div className="bar-edits" data-undo-steps={past.length}>
          <Steps />
          <HistoryButton open={history} show={showHistory} />
          <SaveState saving={saving} />
        </div>
      )}
    </>
  );
}
function Steps(): ReactElement {
  const { past, future } = useWorkspace();
  const { undoKey, redoKey } = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <>
      <IconButton
        icon="undo"
        label="Undo"
        title={`Undo (⌘${undoKey.toUpperCase()})`}
        disabled={!past.length}
        focusableWhenDisabled
        onClick={(): void => {
          dispatch(editUndone());
        }}
      />
      <IconButton
        icon="redo"
        label="Redo"
        title={`Redo (⌘${redoKey.toUpperCase()})`}
        disabled={!future.length}
        focusableWhenDisabled
        onClick={(): void => {
          dispatch(editRedone());
        }}
      />
    </>
  );
}
/** Says that everything is kept, or offers to do it. One place, one control. */
function SaveState({
  saving: { state, keeps, save, saveCopy },
}: {
  saving: Saving;
}): ReactElement {
  if (state === 'unsaved' && !keeps)
    return (
      <Button
        title="Home doesn't keep projects on this device. That is off in Settings."
        onClick={saveCopy}
      >
        Save a copy…
      </Button>
    );
  if (state === 'unsaved') return <SaveButton save={save} />;
  return (
    <span className="save-state" id="save-state" role="status" tabIndex={-1}>
      {state === 'saving' ? 'Saving…' : 'Saved'}
    </span>
  );
}
/** When it goes away because all is saved, the focus goes to the word in its place. */
function SaveButton({ save }: { save: () => void }): ReactElement {
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const element = button.current;
    return (): void => {
      if (document.activeElement === element) focusSoon('save-state');
    };
  }, []);
  return (
    <Button ref={button} title="Save (⌘S)" onClick={save}>
      Save
    </Button>
  );
}
/** The window is named after the project while it is open. */
function useProjectTitle(): void {
  const { projectName } = usePreferences();
  useEffect(() => {
    const before = document.title;
    document.title = `${projectName}, Home`;
    return (): void => {
      document.title = before;
    };
  }, [projectName]);
}
