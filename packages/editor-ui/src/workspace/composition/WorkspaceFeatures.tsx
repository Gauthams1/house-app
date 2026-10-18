import type { ReactNode } from 'react';
import type { PanelRegistration } from '@house/panel-system';
import { ProjectTree } from '@house/project-browser';
import { BuildFeature } from './BuildFeature';
import { Inspector } from '@house/properties-panel';
import { AssetTray } from '@house/asset-library';
import { useEditorSelection } from '@house/editor-react';
import type { WorkspaceView } from '../views/ViewPanel';
import { ViewPanel } from '../views/ViewPanel';
import { InspectionPanel } from '../inspection/InspectionPanel';
import { Assistant } from '../assistant/Assistant';
import { panelDefinitions } from './panel-definitions';
export type WorkspaceSelection = ReturnType<typeof useEditorSelection>;
interface Props {
  selection: WorkspaceSelection;
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
}
export function featurePanels({ selection, view, setView }: Props): PanelRegistration[] {
  const { selected, select, element } = selection;
  const content: Record<string, ReactNode> = {
    model: <ProjectTree selected={selected} select={select} />,
    build: <BuildFeature selected={element} select={select} />,
    assets: <AssetTray selected={element} onPlaced={select} />,
    views: <ViewPanel view={view} setView={setView} />,
    properties: <Inspector element={element} />,
    inspect: <InspectionPanel element={element} select={select} />,
    assistant: <Assistant />,
  };
  return panelDefinitions.map((p) => ({ ...p, content: content[p.id] }));
}
