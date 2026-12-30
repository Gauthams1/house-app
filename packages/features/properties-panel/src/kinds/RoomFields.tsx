import type { ReactElement } from 'react';
import { useSelected } from '../edit/SelectedElement';
import { wallDefaults } from '../edit/measures';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
import { FinishField } from '../finishes/FinishField';
import { floorFinishes, wallFinishes } from '../finishes/finish-look';
import { RoomAccess } from './RoomAccess';
export function RoomFields(): ReactElement {
  const { element, building, readOnly, edit } = useSelected();
  const bound = Boolean(element.wallBindings);
  return (
    <>
      <Section title="Size and position">
        <Pair>
          <MeasureField id="width" fixed={bound} />
          <MeasureField id="depth" fixed={bound} />
          <MeasureField id="x" fixed={bound} />
          <MeasureField id="y" fixed={bound} />
        </Pair>
        {bound && !readOnly && (
          <p className="sel-note">
            The walls of this room are elements of their own. Select a wall to move it.
          </p>
        )}
      </Section>
      <Section title="Floor">
        <FinishField
          label="Floor finish"
          value={element.material}
          finishes={floorFinishes}
          change={(material) => edit((e) => ({ ...e, material }))}
        />
      </Section>
      {building && <Walls />}
      <RoomAccess />
    </>
  );
}
function Walls(): ReactElement {
  const { element, edit } = useSelected();
  const { interior, exterior } = element.finishes ?? wallDefaults.finishes;
  const paint = (side: 'interior' | 'exterior', value: string): string =>
    edit((e) => ({
      ...e,
      finishes: { ...(e.finishes ?? wallDefaults.finishes), [side]: value },
    }));
  return (
    <Section title="Walls">
      <Pair>
        <FinishField
          label="Interior finish"
          value={interior}
          finishes={wallFinishes}
          change={(value) => paint('interior', value)}
        />
        <FinishField
          label="Exterior finish"
          value={exterior}
          finishes={wallFinishes}
          change={(value) => paint('exterior', value)}
        />
        <MeasureField id="wallThickness" />
        <MeasureField id="wallHeight" />
      </Pair>
    </Section>
  );
}
