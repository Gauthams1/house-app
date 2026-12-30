import type { ReactElement } from 'react';
import { lengthLabel } from '@house/editor-react';
import { walls } from '@house/project-model';
import type { Opening, Wall } from '@house/project-model';
import { useSelected } from '../edit/SelectedElement';
import { withOpening } from '../edit/measures';
import { capital } from '../edit/words';
import { PickField, Segments } from '../fields/ChoiceField';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
import { hungOn } from './hang-opening';
import type { Place } from './hang-opening';
import { roomOptions } from './room-options';
const sides = walls.map((id) => ({ id, label: capital(id) }));
/** A door or a window: how it opens, and where it sits in its wall. */
export function OpeningFields(): ReactElement {
  const { opening, kind } = useSelected().element;
  return (
    <>
      <Section title={kind === 'window' ? 'Window opening' : 'Door opening'}>
        <Pair>
          <MeasureField id="width" />
          {opening ? <Leaf opening={opening} /> : <MeasureField id="depth" />}
        </Pair>
      </Section>
      <Section title="Position">
        <Pair>
          <Carrier opening={opening} />
          {opening && kind === 'door' && <LeadsTo opening={opening} />}
        </Pair>
      </Section>
    </>
  );
}
function Leaf({ opening }: { opening: Opening }): ReactElement {
  const { kind } = useSelected().element;
  return (
    <>
      <MeasureField id="openingHeight" />
      {kind === 'window' && <MeasureField id="sill" />}
      {kind === 'window' && <MeasureField id="depth" />}
      <Hanging opening={opening} />
    </>
  );
}
function Hanging({ opening }: { opening: Opening }): ReactElement {
  const { edit } = useSelected();
  return (
    <>
      <Segments
        label="Hinge"
        value={opening.hinge}
        options={[
          { id: 'left', label: 'Left' },
          { id: 'right', label: 'Right' },
        ]}
        change={(hinge) => edit((e) => withOpening(e, { hinge }))}
      />
      <Segments
        label="Swing"
        value={opening.swing}
        options={[
          { id: 'in', label: 'Inward' },
          { id: 'out', label: 'Outward' },
        ]}
        change={(swing) => edit((e) => withOpening(e, { swing }))}
      />
    </>
  );
}
/** The room and wall that carry the opening. Without a room it stands free on the plan. */
function Carrier({ opening }: { opening: Opening | undefined }): ReactElement {
  const { element, elements, preferences, edit } = useSelected();
  const hang = (place: Place): string =>
    edit((e, all) => hungOn(e, place, all, (m) => lengthLabel(m, preferences)));
  return (
    <>
      <PickField
        label="Room"
        value={opening?.roomId ?? ''}
        options={roomOptions(elements, element)}
        find="Find a room"
        placeholder="Choose room"
        change={(roomId) => hang({ roomId })}
      />
      {opening ? (
        <>
          <Segments
            label="Wall"
            value={opening.wall}
            options={sides}
            change={(wall: Wall) => hang({ roomId: opening.roomId, wall })}
          />
          <MeasureField id="offset" />
          <MeasureField id="remaining" />
        </>
      ) : (
        <>
          <MeasureField id="x" />
          <MeasureField id="y" />
          <MeasureField id="rotation" />
        </>
      )}
    </>
  );
}
function LeadsTo({ opening }: { opening: Opening }): ReactElement {
  const { element, elements, edit } = useSelected();
  const rooms = roomOptions(elements, element).filter((r) => r.value !== opening.roomId);
  return (
    <PickField
      label="Leads to"
      value={opening.destinationId ?? ''}
      options={[{ value: '', label: 'Outside' }, ...rooms]}
      find="Find a room"
      change={(id) => edit((e) => withOpening(e, { destinationId: id || undefined }))}
    />
  );
}
