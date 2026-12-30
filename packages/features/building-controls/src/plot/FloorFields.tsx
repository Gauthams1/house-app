import type { ReactElement } from 'react';
import { useBuildingCommand, useWorkspace } from '@house/editor-react';
import { floorRanges } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { MeasureField } from './MeasureField';
/** How high the current floor lies, and how high its new rooms are. */
export function FloorFields({ building }: { building: Building }): ReactElement | null {
  const { activeLevel } = useWorkspace();
  const command = useBuildingCommand();
  const floor = building.levels.find((l) => l.id === activeLevel);
  if (!floor) return null;
  const ranges = floorRanges(floor, building.levels);
  const field = (key: 'elevation' | 'height', label: string): ReactElement => (
    <MeasureField
      label={label}
      value={floor[key]}
      range={ranges[key]}
      set={(value) =>
        command({ type: 'level-edit', level: { ...floor, [key]: value } }, true)
      }
    />
  );
  return (
    <fieldset className="build-floor">
      <legend>Current floor: {floor.name}</legend>
      <div className="build-pair">
        {floor.kind !== 'ground' && field('elevation', 'Elevation')}
        {field('height', 'Room height')}
      </div>
    </fieldset>
  );
}
