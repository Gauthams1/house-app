import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { ModelPanel } from '@house/project-browser';
import { SelectionPanel } from '@house/properties-panel';
import { focusIssues } from '../inspection/focus-issues';
import { issuesOf } from '../inspection/house-issues';
import { usePanelLinks } from './usePanelLinks';
/** The Model panel with its way to Build. */
export function ModelFeature(): ReactElement {
  const { addRoom } = usePanelLinks();
  return <ModelPanel addRoom={addRoom} />;
}
/** The Selection panel with its issues and its ways to the other panels. */
export function SelectionFeature(): ReactElement {
  const { addRoom, open } = usePanelLinks();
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
        openIssues: () => {
          open('issues');
          focusIssues();
        },
        openBuild: () => {
          open('build');
        },
      }}
    />
  );
}
