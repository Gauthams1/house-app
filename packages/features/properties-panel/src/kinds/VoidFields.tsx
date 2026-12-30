import type { ReactElement } from 'react';
import { useSelected } from '../edit/SelectedElement';
import { PickField } from '../fields/ChoiceField';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
import { roomOptions } from '../openings/room-options';
import { Placement } from './Placement';
/** An opening in the floor of a room. */
export function VoidFields(): ReactElement {
  const { element, elements, edit } = useSelected();
  return (
    <>
      <Section title="Floor void">
        <Pair>
          <PickField
            label="Room"
            value={element.roomId ?? ''}
            options={roomOptions(elements, element)}
            find="Find a room"
            placeholder="Choose room"
            change={(roomId) => edit((e) => ({ ...e, roomId }))}
          />
          <MeasureField id="width" />
          <MeasureField id="depth" />
        </Pair>
      </Section>
      <Placement />
    </>
  );
}
