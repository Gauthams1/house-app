import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import {
  appSession,
  gestureGroups,
  subscribeAppSession,
  useEditorSelection,
  usePreferences,
} from '@house/editor-react';
import type { PanelRegistration } from '@house/panel-system';
import { Workbench, WorkspaceShell } from '@house/workspace-shell';
import { BarSlot } from './bar/BarSlot';
import { DesignBar } from './bar/DesignBar';
import { WorkspaceCanvas } from './WorkspaceCanvas';
import { PanelContents } from './workspace/composition/PanelContents';
import {
  useFollowSelection,
  useWorkspaceKeys,
} from './workspace/composition/useWorkspaceKeys';
import { featurePanels } from './workspace/composition/WorkspaceFeatures';
import { useIssueCount } from './workspace/composition/useIssueCount';
import { FloorRail } from './floors/FloorRail';
import { FloorStack } from './floors/FloorStack';
import { DrawingMessages } from './messages/DrawingMessages';
interface Props {
  hidden: boolean;
}
export function DesignWorkspace({ hidden }: Props): ReactElement {
  const count = useIssueCount();
  const selection = useEditorSelection();
  const panels = featurePanels(selection).map((panel) =>
    panel.id === 'issues' ? { ...panel, count } : panel,
  );
  return (
    <div className="design-page" hidden={hidden}>
      <WorkspaceShell panels={panels} gestures={gestureGroups(usePreferences())}>
        <WorkspaceParts panels={panels} hidden={hidden} />
      </WorkspaceShell>
    </div>
  );
}
interface PartProps extends Props {
  panels: PanelRegistration[];
}
const floors = { title: 'Floors', content: <FloorStack />, rail: <FloorRail /> };
/** The bar's controls, the trays with the drawing between them, and what is in the trays. */
function WorkspaceParts({ panels, hidden }: PartProps): ReactElement {
  const { view, selected } = useSyncExternalStore(subscribeAppSession, appSession);
  const { select } = useEditorSelection();
  useWorkspaceKeys(!hidden, view);
  useFollowSelection(selected);
  return (
    <>
      {!hidden && (
        <BarSlot>
          <DesignBar view={view} />
        </BarSlot>
      )}
      <Workbench panels={panels} top={floors} hidden={hidden}>
        <WorkspaceCanvas
          selected={selected}
          select={select}
          hidden={hidden}
          view={view}
        />
        <DrawingMessages />
      </Workbench>
      <PanelContents panels={panels} />
    </>
  );
}
