import { FloorSelect } from '@house/ui';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
import { LevelActions } from './LevelActions';
import { LevelDeleteDialog } from './LevelDeleteDialog';
import { CirculationPlacement } from '../circulation/CirculationPlacement';
import { LevelProperties } from './LevelProperties';
export function LevelControls(): ReactElement | null {
  const { building, activeLevel, readOnly } = useWorkspace();
  const dispatch = useEditorDispatch();
  const [deleting, setDeleting] = useState(false);
  if (!building) return null;
  return (
    <div className="level-controls">
      <FloorSelect
        label="Active floor"
        levels={[...building.levels].sort((a, b): number => a.elevation - b.elevation)}
        value={activeLevel}
        change={(id): void => {
          dispatch(activeLevelChanged(id));
        }}
      />
      <fieldset disabled={readOnly}>
        <LevelActions
          remove={(): void => {
            setDeleting(true);
          }}
        />
        <LevelProperties />
      </fieldset>
      <CirculationPlacement key={`${activeLevel}:${String(building.levels.length)}`} />
      {deleting && (
        <LevelDeleteDialog
          close={(): void => {
            setDeleting(false);
          }}
        />
      )}
    </div>
  );
}
