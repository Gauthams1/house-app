import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
import { CommitNumber, Button } from '@house/ui';
export function FootprintFields(): ReactElement | null {
  const building = useWorkspace().building;
  const command = useBuildingCommand();
  if (!building) return null;
  return (
    <>
      <h4>House footprint</h4>
      {(['x', 'y', 'width', 'depth'] as const).map((key): ReactElement => (
        <CommitNumber
          key={key}
          label={`House ${key} (m)`}
          value={building.footprint[key]}
          commit={(n): string =>
            command(
              key === 'x' || key === 'y'
                ? {
                    type: 'move',
                    ...{ x: building.footprint.x, y: building.footprint.y, [key]: n },
                  }
                : { type: 'footprint', footprint: { ...building.footprint, [key]: n } },
              true,
            )
          }
        />
      ))}
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'rotate' });
        }}
      >
        Rotate house 90°
      </Button>
    </>
  );
}
