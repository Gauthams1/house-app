import { FloorSelect } from '@house/ui';
import type { ReactElement } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { useEditorDispatch, useWorkspace } from '@house/editor-react';
export function FloorNavigation({
  showPlan,
}: {
  showPlan: () => void;
}): ReactElement | null {
  const { building, activeLevel } = useWorkspace();
  const dispatch = useEditorDispatch();
  if (!building) return null;
  return (
    <FloorSelect
      label="Floor"
      levels={building.levels}
      value={activeLevel}
      change={(id): void => {
        dispatch(activeLevelChanged(id));
        showPlan();
      }}
    />
  );
}
