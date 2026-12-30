import type { ReactElement, ReactNode } from 'react';
import type { PanelRegistration } from '@house/panel-system';
import { BuildFeature } from './BuildFeature';
import { LibraryPanel } from '@house/asset-library';
import type { useEditorSelection } from '@house/editor-react';
import type { AssetRecord } from '@house/editor-state';
import { ItemSymbol } from '@house/plan-view';
import { ModelPanel } from '@house/project-browser';
import { IssuesPanel } from '../inspection/IssuesPanel';
import { AssistantPanel } from '../assistant/AssistantPanel';
import { SelectionFeature } from './PanelFeatures';
import { panelDefinitions } from './panel-definitions';
const drawItem = (asset: AssetRecord): ReactElement => <ItemSymbol asset={asset} />;
export type WorkspaceSelection = ReturnType<typeof useEditorSelection>;
export function featurePanels({ element }: WorkspaceSelection): PanelRegistration[] {
  const content: Record<string, ReactNode> = {
    model: <ModelPanel />,
    build: <BuildFeature selected={element} />,
    assets: <LibraryPanel selected={element} draw={drawItem} />,
    properties: <SelectionFeature />,
    issues: <IssuesPanel />,
    assistant: <AssistantPanel />,
  };
  return panelDefinitions.map((p) => ({ ...p, content: content[p.id] }));
}
