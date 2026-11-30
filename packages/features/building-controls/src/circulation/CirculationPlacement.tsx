import { FloorSelect } from '@house/ui';
import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
export function CirculationPlacement(): ReactElement | null {
  const { building, activeLevel, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  const level = building?.levels.find((l): boolean => l.id === activeLevel);
  const targets =
    building?.levels
      .filter((l): boolean => l.id !== activeLevel)
      .sort(
        (a, b): number =>
          Math.abs(a.elevation - (level?.elevation ?? 0)) -
          Math.abs(b.elevation - (level?.elevation ?? 0)),
      ) ?? [];
  const [target, setTarget] = useState(targets[0]?.id ?? '');
  if (!targets.length) return null;
  return (
    <fieldset disabled={readOnly}>
      <FloorSelect
        label="Connect to floor"
        levels={targets}
        value={target}
        change={setTarget}
      />
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'circulation', kind: 'stair', from: activeLevel, to: target });
        }}
      >
        Add stairs
      </Button>
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'circulation', kind: 'ramp', from: activeLevel, to: target });
        }}
      >
        Add ramp
      </Button>
    </fieldset>
  );
}
