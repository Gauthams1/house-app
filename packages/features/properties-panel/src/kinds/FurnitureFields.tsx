import type { ReactElement } from 'react';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
import { Placement } from './Placement';
export function FurnitureFields(): ReactElement {
  return (
    <>
      <Section title="Size">
        <Pair>
          <MeasureField id="width" />
          <MeasureField id="depth" />
        </Pair>
      </Section>
      <Placement />
    </>
  );
}
