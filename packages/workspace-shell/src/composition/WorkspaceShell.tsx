import type { ReactElement, ReactNode } from 'react';
import { PanelContext, usePanelLayout } from '@house/panel-system';
import type { PanelRegistration } from '@house/panel-system';
import { WorkspacePanels } from '../layout/WorkspacePanels';
interface Props {
  panels: PanelRegistration[];
  children: ReactNode;
  toolbar?: ReactNode;
  openSettings: () => void;
}
export function WorkspaceShell(props: Props): ReactElement {
  const controller = usePanelLayout(props.panels);
  return (
    <PanelContext value={controller}>
      <WorkspacePanels {...props} />
    </PanelContext>
  );
}
