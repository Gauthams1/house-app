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
  const count = useAffected(floor.id);
  return (
    <ConfirmationDialog
      title={`Delete ${floor.name}?`}
      close={close}
      initialFocus={cancel}
    >
      <p>{effectText(count)}</p>
      {count > 0 && <Elsewhere {...{ floor, floors, moveTo, setMoveTo }} />}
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
interface ElsewhereProps extends Pick<Props, 'floor' | 'floors'> {
  /** The floor that gets the elements, or '' when they go too. */
  moveTo: string;
  setMoveTo: (floor: string) => void;
}
function Elsewhere(props: ElsewhereProps): ReactElement {
  const { floor, floors, moveTo, setMoveTo } = props;
  return (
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
  );
}
/** How many elements stand on a floor or lead to it. */
function useAffected(floor: string): number {
  const { elements } = useWorkspace();
  return elements.filter(
    ({ levelId, circulation }): boolean =>
      levelId === floor || circulation?.from === floor || circulation?.to === floor,
  ).length;
}
function effectText(count: number): string {
  if (count === 0) return 'Nothing stands on this floor. Undo brings it back.';
  const what = count === 1 ? '1 element' : `${String(count)} elements`;
  return `Affects ${what} and removes stairs and ramps connected to this floor. Undo restores it all.`;
}
