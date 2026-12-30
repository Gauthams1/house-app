import type { ReactElement } from 'react';
import { useLevelName, useVisibleWorkspace, useWorkspace } from '@house/editor-react';
import { Button } from '@house/ui';
import { startOf } from '../plan-bounds';
/** A floor without anything on it says so, and offers the first thing to do there. */
export function EmptyFloor({ addRoom }: { addRoom: () => void }): ReactElement | null {
  const { elements, readOnly } = useWorkspace();
  const floor = useVisibleWorkspace();
  const name = useLevelName();
  if (floor.elements.length > 0) return null;
  const start = startOf(floor);
  return (
    <div className="placing-empty">
      <h3>{name} is empty</h3>
      {start && <p>{`The outline is your ${start.on}.`}</p>}
      {!readOnly && (
        <Button variant="default" onClick={addRoom}>
          {elements.length === 0 ? 'Draw the first room' : 'Add room'}
        </Button>
      )}
    </div>
  );
}
