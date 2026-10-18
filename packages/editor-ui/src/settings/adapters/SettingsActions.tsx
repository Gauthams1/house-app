import { DrawingExport } from '../../DrawingExport';
import { ConnectionsPanel } from '../connections/ConnectionsPanel';
import { CollaborationPanel } from '../collaboration/CollaborationPanel';
import type { ReactElement } from 'react';
import { ProjectFiles } from '../../ProjectFiles';
import { NewProject } from '../../NewProject';
import { ExportPanel } from '../../ExportPanel';
import { PrivacyPanel } from '../privacy/PrivacyPanel';
import { AboutPanel } from '../updates/AboutPanel';
export function SettingsActions({ section }: { section: string }): ReactElement | null {
  const components: Record<string, () => ReactElement> = {
    connections: ConnectionsPanel,
    collaboration: CollaborationPanel,
    defaults: NewProject,
    files: ProjectFiles,
    exchange: ProjectFiles,
    drawings: DrawingExport,
    export: ExportPanel,
    privacy: PrivacyPanel,
    about: AboutPanel,
  };
  const Component = components[section];
  return Component ? <Component /> : null;
}
