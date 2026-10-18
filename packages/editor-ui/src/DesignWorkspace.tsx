import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { WorkspaceShell } from '@house/workspace-shell';
import {
  appSession,
  subscribeAppSession,
  changeAppSession,
  useEditorSelection,
} from '@house/editor-react';
import { DesignViewBar } from './DesignViewBar';
import { WorkspaceFooter } from './WorkspaceFooter';
import { Header } from './Header';
import { featurePanels } from './workspace/composition/WorkspaceFeatures';
import { WorkspaceBody } from './workspace/composition/WorkspaceBody';
import type { WorkspaceView } from './workspace/views/ViewPanel';
interface Props {
  hidden: boolean;
  openSettings: () => void;
}
export function DesignWorkspace({ hidden, openSettings }: Props): ReactElement {
  const { view } = useSyncExternalStore(subscribeAppSession, appSession);
  const setView = (next: WorkspaceView): void => {
    changeAppSession({ view: next });
  };
  const selection = useEditorSelection();
  const panels = featurePanels({ selection, view, setView });
  return (
    <div className="design-page" hidden={hidden}>
      <Header />
      <WorkspaceShell
        panels={panels}
        openSettings={openSettings}
        toolbar={<DesignViewBar view={view} setView={setView} />}
      >
        <WorkspaceBody
          selection={selection}
          hidden={hidden}
          view={view}
          openSettings={openSettings}
        />
      </WorkspaceShell>
      <WorkspaceFooter />
    </div>
  );
}
