import type { ReactNode } from 'react';
import type { PanelRegistration } from '@house/panel-system';
import { BuildFeature } from './BuildFeature';
import { Inspector } from '@house/properties-panel';
import { AssetTray } from '@house/asset-library';
import { useEditorSelection } from '@house/editor-react';
import { InspectionPanel } from '../inspection/InspectionPanel';
import { Assistant } from '../assistant/Assistant';
import { ModelFeature } from './PanelFeatures';
import { panelDefinitions } from './panel-definitions';
export type WorkspaceSelection = ReturnType<typeof useEditorSelection>;
export function featurePanels(selection: WorkspaceSelection): PanelRegistration[] {
  const { select, element } = selection;
  const content: Record<string, ReactNode> = {
    model: <ModelFeature />,
    build: <BuildFeature selected={element} select={select} />,
    assets: <AssetTray selected={element} onPlaced={select} />,
    properties: <Inspector element={element} />,
    issues: <InspectionPanel element={element} select={select} />,
    assistant: <Assistant />,
  };
  return panelDefinitions.map((p) => ({ ...p, content: content[p.id] }));
}
