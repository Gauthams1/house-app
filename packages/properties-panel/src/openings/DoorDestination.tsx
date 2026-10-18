import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Opening } from '@house/project-model';
export function DoorDestination({
  opening,
  rooms,
  change,
}: {
  opening: Opening;
  rooms: Element[];
  change: (update: Partial<Opening>) => void;
}): ReactElement {
  return (
    <label>
      Destination
      <NativeSelect
        value={opening.destinationId ?? ''}
        onChange={(event): void => {
          change({ destinationId: event.target.value || undefined });
        }}
      >
        <option value="">Outside</option>
        {rooms
          .filter((room): boolean => room.id !== opening.roomId)
          .map((room): ReactElement => (
            <option key={room.id} value={room.id}>
              {room.name} · {room.id}
            </option>
          ))}
      </NativeSelect>
    </label>
  );
}
