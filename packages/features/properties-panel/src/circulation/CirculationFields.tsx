import { FloorSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { CirculationReadout } from './CirculationReadout';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
import { CommitNumber } from '@house/ui';
export function CirculationFields({
  element,
}: {
  element: Element;
}): ReactElement | null {
  const { building, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  const c = element.circulation;
  if (!building || !c) return null;
  return (
    <fieldset disabled={readOnly} className="fields">
      <h3>Floor connection</h3>
      {(['from', 'to'] as const).map((key): ReactElement => (
        <FloorSelect
          key={key}
          label={`${key} floor`}
          levels={building.levels}
          value={c[key]}
          change={(id): void => {
            command({
              type: 'element',
              element: {
                ...element,
                ...(key === 'from' ? { levelId: id } : {}),
                circulation: { ...c, [key]: id },
              },
            });
          }}
        />
      ))}
      <CommitNumber
        label="Landing length (m)"
        value={c.landing}
        commit={(n): string =>
          command(
            {
              type: 'element',
              element: { ...element, circulation: { ...c, landing: n } },
            },
            true,
          )
        }
      />
      <CirculationReadout element={element} />
    </fieldset>
  );
}
