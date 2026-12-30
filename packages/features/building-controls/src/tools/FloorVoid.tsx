import type { ReactElement } from 'react';
import { handSource, useHand } from '@house/editor-react';
import { voidSize } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { Button } from '@house/ui';
import { Say, Section } from '../section/Section';
interface Props {
  selected: Element | undefined;
  disabled: boolean;
}
/** Cuts an opening in the floor of the selected room, such as above a stair. */
export function FloorVoid({ selected, disabled }: Props): ReactElement {
  const held = useHand()?.tool === 'void';
  const room = selected?.kind === 'room' ? selected : undefined;
  const source = handSource(
    () => ({ tool: 'void', ...voidSize, roomId: room?.id }),
    held,
  );
  return (
    <Section title="Floor void">
      <Say>
        {room
          ? `Cuts a void in the floor of ${room.name}.`
          : 'Select a room to cut a void in its floor.'}
      </Say>
      <div className="build-actions">
        <Button variant="secondary" disabled={disabled || !(room ?? held)} {...source}>
          {held ? 'Cancel' : 'Add floor void'}
        </Button>
      </div>
    </Section>
  );
}
