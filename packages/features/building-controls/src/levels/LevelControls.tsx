import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { CirculationPlacement } from '../circulation/CirculationPlacement';
import { LevelProperties } from './LevelProperties';
/** Values of the current floor. Floors are added, named and deleted in the left tray. */
export function LevelControls(): ReactElement | null {
  const { building, activeLevel, readOnly } = useWorkspace();
  if (!building) return null;
  return (
    <div className="level-controls">
      <fieldset disabled={readOnly}>
        <LevelProperties />
      </fieldset>
      <CirculationPlacement key={`${activeLevel}:${String(building.levels.length)}`} />
    </div>
  );
}
