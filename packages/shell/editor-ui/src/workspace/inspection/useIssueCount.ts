import { useWorkspace } from '@house/editor-react';
import { issuesOf } from './house-issues';
/** How many issues the house has, for the tab of the Issues panel. */
export function useIssueCount(): number {
  return issuesOf(useWorkspace()).length;
}
