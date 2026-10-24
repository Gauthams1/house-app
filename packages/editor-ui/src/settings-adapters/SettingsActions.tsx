import { DrawingExport } from '../DrawingExport';
import { ConnectionsPanel } from '@house/settings';
import { CollaborationPanel } from '@house/settings';
import type { ReactElement } from 'react';
import { ProjectFiles } from '../ProjectFiles';
import { NewProject } from '../NewProject';
import { ExportPanel } from '../ExportPanel';
import { PrivacyPanel } from '@house/settings';
import { AboutPanel } from '@house/settings';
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
