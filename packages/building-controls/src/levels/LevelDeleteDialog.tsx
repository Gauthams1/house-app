import { ConfirmationDialog, NativeSelect, Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
export function LevelDeleteDialog({ close }: { close: () => void }): ReactElement {
  const { building, elements, activeLevel } = useWorkspace();
  const [target, setTarget] = useState('');
  const command = useBuildingCommand();
  const affected = elements.filter(
    (e): boolean => e.levelId === activeLevel || e.circulation?.to === activeLevel,
  );
  return (
    <ConfirmationDialog title="Delete floor" close={close}>
      <p>
        {affected.length} elements are affected. Stairs and ramps connected to this floor
        will be removed. Undo restores the entire floor.
      </p>
      <label>
        Contents
        <NativeSelect
          value={target}
          onChange={(e): void => {
            setTarget(e.target.value);
          }}
        >
          <option value="">Remove contents</option>
          {building?.levels
            .filter((l): boolean => l.id !== activeLevel)
            .map((l): ReactElement => (
              <option key={l.id} value={l.id}>
                Reassign to {l.name}
              </option>
            ))}
        </NativeSelect>
      </label>
      <Button type="button" onClick={close}>
        Cancel
      </Button>
      <Button
        type="button"
        onClick={(): void => {
          command({
            type: 'level-delete',
            id: activeLevel,
            ...(target ? { reassign: target } : {}),
          });
          close();
        }}
      >
        Delete floor
      </Button>
    </ConfirmationDialog>
  );
}
