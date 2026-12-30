import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';

import { SelectionPanel } from '@house/properties-panel';
import { issuesOf } from '../inspection/house-issues';
import { usePanelLinks } from './usePanelLinks';

/** The Selection panel with its issues and its ways to the other panels. */
export function SelectionFeature(): ReactElement {
  const { addRoom, open, openIssues } = usePanelLinks();
  const workspace = useWorkspace();
  const issues = issuesOf(workspace);
  return (
    <SelectionPanel
      issues={{
        of: (id) => issues.filter((issue) => issue.id === id).length,
        onFloor: issues.filter((issue) => issue.levelId === workspace.activeLevel).length,
      }}
      ways={{
        addRoom,
        openLibrary: () => {
          open('assets');
        },
        openIssues,
        openBuild: () => {
          open('build');
        },
      }}
    />
  );
}
