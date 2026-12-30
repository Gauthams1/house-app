import type { ReactElement } from 'react';
import { useEditorShortcuts } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
import { BottomPanels } from '@house/workspace-shell';
import { WorkspaceCanvas } from '../../WorkspaceCanvas';
import { CommandsPanel } from '../commands/CommandsPanel';
import { ChangesPanel } from '../history/ChangesPanel';
import { InspectionPanel } from '../inspection/InspectionPanel';
import type { WorkspaceSelection } from './WorkspaceFeatures';
import type { WorkspaceView } from '../views/ViewPanel';
interface Props {
  selection: WorkspaceSelection;
  hidden: boolean;
  view: WorkspaceView;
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
          {
            id: 'issues',
            title: 'Issues',
            icon: 'issues',
            content: (
              <InspectionPanel element={selection.element} select={selection.select} />
            ),
          },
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
