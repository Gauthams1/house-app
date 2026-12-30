import type { ReactElement } from 'react';
import { useBuildingCommand, useWorkspace } from '@house/editor-react';
import { houseRanges } from '@house/editor-state';
import type { HouseField } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { Button, Problem } from '@house/ui';
import { MeasureField } from './MeasureField';
import { useAttempt } from './useAttempt';
/** How large the house is and where it stands. Moving it takes everything in it along. */
export function HouseFields({ building }: { building: Building }): ReactElement {
  const { elements, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  const { problem, attempt } = useAttempt();
  const { footprint } = building;
  const ranges = houseRanges(building, elements);
  const set = (key: HouseField, value: number): string => {
    const next = { ...footprint, [key]: value };
    const moves = key === 'x' || key === 'y';
    return command(
      moves
        ? { type: 'move', x: next.x, y: next.y }
        : { type: 'footprint', footprint: next },
      true,
    );
  };
  const field = (key: HouseField, label: string): ReactElement => (
    <MeasureField
      label={label}
      value={footprint[key]}
      range={ranges[key]}
      set={(value) => set(key, value)}
    />
  );
  return (
    <>
      <div className="build-pair">
        {field('width', 'House width')}
        {field('depth', 'House depth')}
        {field('x', 'Offset in plot, X')}
        {field('y', 'Offset in plot, Y')}
      </div>
      <div className="build-actions">
        <Button
          variant="secondary"
          disabled={readOnly}
          onClick={(): void => {
            attempt(() => command({ type: 'rotate' }, true));
          }}
        >
          Rotate house 90°
        </Button>
      </div>
      <Problem text={problem} />
    </>
  );
}
