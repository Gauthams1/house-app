import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { roomAdded } from '@house/editor-state';
import { useEditorDispatch, useWorkspace, useEditorStore } from '@house/editor-react';
export function RoomCreation({ select }: { select: (id: string) => void }): ReactElement {
  const store = useEditorStore();
  const dispatch = useEditorDispatch();
  const state = useWorkspace();
  return (
    <section>
      <h3>Rooms</h3>
      <p>
        Add a room on the active floor, then drag it into place and set dimensions in
        Properties.
      </p>
      <Button
        type="button"
        disabled={state.readOnly}
        onClick={(): void => {
          dispatch(roomAdded());
          const added = store
            .getState()
            .workspace.elements.find(
              (e): boolean =>
                !state.elements.some((previous): boolean => previous.id === e.id),
            );
          if (added) select(added.id);
        }}
      >
        Add room
      </Button>
    </section>
  );
}
