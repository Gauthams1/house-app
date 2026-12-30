import { useMemo } from 'react';
import { useWorkspace } from '@house/editor-react';
import { buildingIssues, spatialWarnings } from '@house/project-model';
/** How many problems the Issues panel lists. */
export function useIssueCount(): number {
  const { building, elements } = useWorkspace();
  return useMemo(() => {
    if (building)
      return buildingIssues({ version: 1, name: 'House', elements, building }).length;
    return spatialWarnings(elements.filter((e) => (e.levelId ?? 'G') === 'G')).length;
  }, [building, elements]);
}
