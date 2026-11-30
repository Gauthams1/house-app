import { Button } from '@house/ui';
import { useBuildingCommand } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { doorwayAdded } from '@house/editor-state';
import { accessWarnings, hasOutsideRoute } from '@house/project-model';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
export function RoomAccess({ room }: { room: Element }): ReactElement {
  const state = useWorkspace();
  const dispatch = useEditorDispatch();
  const command = useBuildingCommand();
  const warnings = accessWarnings(room, state.elements);
  return (
    <section className="room-access">
      <h3>Room access</h3>
      {warnings.map((warning): ReactElement => (
        <p key={warning} className="danger">
          {warning}
        </p>
      ))}
      <p>
        {hasOutsideRoute(room.id, state.elements)
          ? 'Connected doorway / stair route to Outside.'
          : 'No connected doorway / stair route to Outside.'}
      </p>
      <Button
        type="button"
        disabled={state.readOnly}
        onClick={(): void => {
          dispatch(doorwayAdded(room.id));
        }}
      >
        Add doorway
      </Button>
      {state.building && (
        <Button
          type="button"
          disabled={state.readOnly}
          onClick={(): void => {
            command({ type: 'window', roomId: room.id, wall: 'north' });
          }}
        >
          Add window
        </Button>
      )}
      <small>
        Select the doorway to set its wall and destination. Access feedback is schematic;
        it does not check building regulations.
      </small>
    </section>
  );
}
