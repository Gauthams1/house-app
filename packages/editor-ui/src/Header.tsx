import { ProjectSaveControls } from './files/ProjectSaveControls';
import { Button } from '@house/ui';
import { useLevelName } from '@house/editor-react';
import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { editUndone, editRedone } from '@house/editor-state';
import { RecoverySaveControls } from './files/RecoverySaveControls';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
export function Header(): ReactElement {
  const preferences = usePreferences();
  const state = useWorkspace();
  const dispatch = useEditorDispatch();
  return (
    <div className="project-toolbar">
      <strong>{preferences.projectName}</strong>
      <small>Option A / {useLevelName()}</small>
      <span className="toolbar-spacer" />
      <Button
        type="button"
        disabled={state.readOnly || !state.past.length}
        onClick={(): void => {
          dispatch(editUndone());
        }}
      >
        Undo
      </Button>
      <Button
        type="button"
        disabled={state.readOnly || !state.future.length}
        onClick={(): void => {
          dispatch(editRedone());
        }}
      >
        Redo
      </Button>
      {window.houseDesktop?.files ? <ProjectSaveControls /> : <RecoverySaveControls />}
    </div>
  );
}
