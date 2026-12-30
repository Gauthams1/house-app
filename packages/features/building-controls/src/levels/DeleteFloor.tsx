import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import type { Floor } from '@house/editor-react';
import { Button, ConfirmationDialog, NativeSelect } from '@house/ui';
import { useFloorActions } from './useFloorActions';
interface Props {
  floor: Floor;
  floors: Floor[];
  close: () => void;
}
/** Asks what happens to the elements of a floor before it goes. */
export function DeleteFloor({ floor, floors, close }: Props): ReactElement {
  const { remove } = useFloorActions();
  const [moveTo, setMoveTo] = useState('');
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <ConfirmationDialog
      title={`Delete ${floor.name}?`}
      close={close}
      initialFocus={cancel}
    >
      <Effect floor={floor.id} />
      <label className="dialog-field">
        Elements on this floor
        <NativeSelect
          value={moveTo}
          onChange={(event): void => {
            setMoveTo(event.target.value);
          }}
        >
          <option value="">Delete them</option>
          {floors.map(({ id, name }) =>
            id === floor.id ? null : (
              <option key={id} value={id}>
                Move to {name}
              </option>
            ),
          )}
        </NativeSelect>
      </label>
      <div className="dialog-actions">
        <Button variant="ghost" ref={cancel} onClick={close}>
          Cancel
        </Button>
        <Button
          variant="destructive"
          onClick={(): void => {
            close();
            remove(moveTo);
          }}
        >
          Delete floor
        </Button>
      </div>
    </ConfirmationDialog>
  );
}
function Effect({ floor }: { floor: string }): ReactElement {
  const { elements } = useWorkspace();
  const count = elements.filter(
    ({ levelId, circulation }): boolean =>
      levelId === floor || circulation?.from === floor || circulation?.to === floor,
  ).length;
  return (
    <p>
      Affects {count} {count === 1 ? 'element' : 'elements'} and removes stairs and ramps
      connected to this floor. Undo restores it all.
    </p>
  );
}
