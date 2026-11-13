import { FinishSelect } from './FinishSelect';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { useBuildingCommand } from '@house/editor-react';
import { useWorkspace } from '@house/editor-react';
import { CommitNumber } from '@house/ui';
export function WallFinishFields({ element }: { element: Element }): ReactElement | null {
  const { building, readOnly } = useWorkspace();
  const command = useBuildingCommand();
  if (!building) return null;
  const finishes = element.finishes ?? {
    interior: 'plaster',
    exterior: 'brick',
    thickness: 0.2,
  };
  return (
    <fieldset disabled={readOnly} className="fields">
      <h3>Wall assembly</h3>
      {(['interior', 'exterior'] as const).map((side): ReactElement => (
        <FinishSelect
          key={side}
          label={`${side} wall finish`}
          value={finishes[side]}
          change={(value): void => {
            command({
              type: 'element',
              element: { ...element, finishes: { ...finishes, [side]: value } },
            });
          }}
        />
      ))}
      <CommitNumber
        label="Wall thickness (m)"
        value={finishes.thickness}
        commit={(n): string =>
          command(
            {
              type: 'element',
              element: { ...element, finishes: { ...finishes, thickness: n } },
            },
            true,
          )
        }
      />
      <CommitNumber
        label="Wall height (m)"
        value={element.height ?? 2.8}
        commit={(n): string =>
          command({ type: 'element', element: { ...element, height: n } }, true)
        }
      />
    </fieldset>
  );
}
