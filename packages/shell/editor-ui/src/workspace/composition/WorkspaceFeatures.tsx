import type { ReactNode } from 'react';
import type { PanelRegistration } from '@house/panel-system';
import { BuildFeature } from './BuildFeature';
import { AssetTray } from '@house/asset-library';
import { useEditorSelection } from '@house/editor-react';
import { IssuesPanel } from '../inspection/IssuesPanel';
import { AssistantPanel } from '../assistant/AssistantPanel';
import { ModelFeature, SelectionFeature } from './PanelFeatures';
import { panelDefinitions } from './panel-definitions';
export type WorkspaceSelection = ReturnType<typeof useEditorSelection>;
export function featurePanels(selection: WorkspaceSelection): PanelRegistration[] {
  const { select, element } = selection;
  const content: Record<string, ReactNode> = {
    model: <ModelFeature />,
    build: <BuildFeature selected={element} select={select} />,
    assets: <AssetTray selected={element} onPlaced={select} />,
    properties: <SelectionFeature />,
    issues: <IssuesPanel />,
    assistant: <AssistantPanel />,
  };
  return panelDefinitions.map((p) => ({ ...p, content: content[p.id] }));
}
