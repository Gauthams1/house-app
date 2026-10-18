import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@house/editor-state';
import type { Room } from '@house/project-model';
import { roomArea } from '@house/project-model';

export function RoomPreview(): ReactElement {
  const room = useSelector(
    (state: RootState): Room | undefined => state.project.entities['R01'],
  );
  if (!room) return <p>No room selected.</p>;
  return (
    <svg
      viewBox="0 0 600 400"
      role="img"
      aria-label={`${room.name}, ${String(roomArea(room))} square metres`}
    >
      <rect x="50" y="50" width="500" height="300" />
      <text x="300" y="195" textAnchor="middle">
        {room.name}
      </text>
      <text x="300" y="225" textAnchor="middle">
        {roomArea(room)} m²
      </text>
    </svg>
  );
}
