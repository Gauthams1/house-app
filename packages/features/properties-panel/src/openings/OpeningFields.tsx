import { NativeSelect } from '@house/ui';
import { DoorDestination } from './DoorDestination';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { useOpeningEdit } from './useOpeningEdit';
import { DoorWallFields } from './DoorWallFields';
export function OpeningFields({ element }: { element: Element }): ReactElement {
  const edit = useOpeningEdit(element);
  return (
    <section className="room-access">
      <h3>{element.kind === 'window' ? 'Window opening' : 'Door opening'}</h3>
      <fieldset className="fields" disabled={edit.readOnly}>
        <label>
          Host room
          <NativeSelect
            value={element.opening?.roomId ?? ''}
            onChange={(event): void => {
              edit.host(event.target.value);
            }}
          >
            <option value="">Choose room</option>
            {edit.rooms.map((room): ReactElement => (
              <option value={room.id} key={room.id}>
                {room.name} · {room.id}
              </option>
            ))}
          </NativeSelect>
        </label>
        {element.opening && (
          <>
            <DoorWallFields opening={element.opening} change={edit.change} />
            {element.kind === 'door' && (
              <DoorDestination
                opening={element.opening}
                rooms={edit.rooms}
                change={edit.change}
              />
            )}
          </>
        )}
      </fieldset>
      {edit.error && (
        <p role="alert" className="danger">
          {edit.error}
        </p>
      )}
      <small>
        Drag slides a hosted opening along the nearest room wall. The 3D wall has a true
        opening.
      </small>
    </section>
  );
}
