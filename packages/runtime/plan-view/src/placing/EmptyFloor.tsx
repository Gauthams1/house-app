import type { ReactElement } from 'react';
import {
  pickUp,
  useLevelName,
  usePreferences,
  useVisibleWorkspace,
  useWorkspace,
} from '@house/editor-react';
import { Button } from '@house/ui';
/** A floor without anything on it says so, and offers the first thing to do there. */
export function EmptyFloor(): ReactElement | null {
  const { elements, building, readOnly } = useWorkspace();
  const onThisFloor = useVisibleWorkspace().elements;
  const { defaultWidth, defaultDepth } = usePreferences();
  const name = useLevelName();
  if (onThisFloor.length > 0) return null;
  const first = elements.length === 0;
  return (
    <div className="placing-empty">
      <h3>{name} is empty</h3>
      {first && building && <p>The outline is your plot.</p>}
      {!first && !readOnly && <p>Add a room to start this floor.</p>}
      {!readOnly && (
        <Button
          variant="default"
          onClick={(): void => {
            pickUp({ tool: 'room', width: defaultWidth, depth: defaultDepth });
          }}
        >
          {first ? 'Draw the first room' : 'Add room'}
        </Button>
      )}
    </div>
  );
}
