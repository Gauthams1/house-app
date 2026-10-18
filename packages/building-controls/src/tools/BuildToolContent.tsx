import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { RoomCreation } from './RoomCreation';
import { useWorkspace } from '@house/editor-react';
import { RoomAccess } from '../rooms/RoomAccess';
import { CirculationPlacement } from '../circulation/CirculationPlacement';
interface Props {
  tool: string;
  selected: Element | undefined;
  inspect: () => void;
  select: (id: string) => void;
}
export function BuildToolContent({
  tool,
  selected,
  inspect,
  select,
}: Props): ReactElement {
  const state = useWorkspace();
  if (tool === 'room') return <RoomCreation select={select} />;
  if (tool === 'wall')
    return (
      <section>
        <h3>Room walls</h3>
        <p>
          Walls follow the room boundary. Select a room to edit thickness, interior finish
          and exterior finish in Properties.
        </p>
        <Button type="button" disabled={!selected} onClick={inspect}>
          Edit selected properties
        </Button>
      </section>
    );
  if (tool === 'door' || tool === 'window')
    return (
      <section>
        <h3>Hosted openings</h3>
        {selected?.kind === 'room' ? (
          <RoomAccess room={selected} />
        ) : (
          <p>Select a room in Model or on the canvas to add a doorway or window.</p>
        )}
      </section>
    );
  return (
    <section>
      <h3>Stairs & ramps</h3>
      {state.building && state.building.levels.length > 1 ? (
        <CirculationPlacement
          key={`${state.activeLevel}:${String(state.building.levels.length)}`}
        />
      ) : (
        <p>
          Add another floor using Plot, building & floors to create a connected stair or
          ramp.
        </p>
      )}
    </section>
  );
}
