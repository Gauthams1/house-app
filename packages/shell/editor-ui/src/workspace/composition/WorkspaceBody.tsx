import type { ReactElement } from 'react';
import { useEditorShortcuts } from '@house/editor-react';
import type { AppSession } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
import { BottomPanels } from '@house/workspace-shell';
import { WorkspaceCanvas } from '../../WorkspaceCanvas';
import { CommandsPanel } from '../commands/CommandsPanel';
import { ChangesPanel } from '../history/ChangesPanel';
import type { WorkspaceSelection } from './WorkspaceFeatures';
interface Props {
  selection: WorkspaceSelection;
  hidden: boolean;
  view: AppSession['view'];
  openSettings: () => void;
}
export function WorkspaceBody({
  selection,
  hidden,
  view,
  openSettings,
}: Props): ReactElement {
  const { dispatch } = usePanelController();
  useEditorShortcuts(hidden, (): void => {
    dispatch({ type: 'open', id: 'assets' });
  });
  return (
    <>
      <WorkspaceCanvas
        selected={selection.selected}
        select={selection.select}
        hidden={hidden}
        view={view}
      />
      <BottomPanels
        panels={[
          { id: 'changes', title: 'Changes', icon: 'history', content: <ChangesPanel /> },
          {
            id: 'commands',
            title: 'Commands',
            icon: 'terminal',
            content: <CommandsPanel openSettings={openSettings} />,
          },
        ]}
      />
    </>
  );
}
