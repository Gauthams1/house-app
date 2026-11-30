import { Button, Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { buildingIssues } from '@house/project-model';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
export function BuildingIssues({
  select,
}: {
  select: (id: string) => void;
}): ReactElement | null {
  const state = useWorkspace();
  const dispatch = useEditorDispatch();
  const issues = buildingIssues({
    version: 1,
    name: 'House',
    elements: state.elements,
    building: state.building,
  });
  if (!issues.length) return null;
  return (
    <Disclosure
      className="spatial-warnings"
      summary={<> {issues.length} building review items </>}
    >
      <ul>
        {issues.map((issue): ReactElement => (
          <li key={`${issue.id}:${issue.message}`}>
            <Button
              type="button"
              onClick={(): void => {
                dispatch(activeLevelChanged(issue.levelId));
                select(issue.id);
              }}
            >
              {issue.levelId} · {issue.id}: {issue.message}
            </Button>
          </li>
        ))}
      </ul>
      <small>Schematic checks are design feedback, not regulatory approval.</small>
    </Disclosure>
  );
}
