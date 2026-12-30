import type { ReactElement } from 'react';
import { partNames } from '@house/editor-state';
import type { PartType } from '@house/editor-state';
import { componentTypes } from '@house/project-model';
import { Icon } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { PickField, Segments } from '../fields/ChoiceField';
import { MeasureField } from '../fields/MeasureField';
import { Pair, Section } from '../fields/Section';
import { MaterialField } from '../finishes/MaterialField';
import { Placement } from './Placement';
const types = componentTypes
  .map((value) => ({
    value,
    label: partNames[value],
    picture: <Icon name={value} />,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));
/** Walls, roofs, plants and everything else that belongs to the house or the plot. */
export function PartFields(): ReactElement {
  const { element, edit } = useSelected();
  const type = element.architecture?.type;
  return (
    <>
      <Section title="Element">
        <Pair>
          <PickField
            label="Element type"
            value={type ?? ''}
            options={types}
            find="Find a type"
            change={(id) =>
              edit((e) =>
                e.architecture
                  ? { ...e, architecture: { ...e.architecture, type: id as PartType } }
                  : e,
              )
            }
          />
          <MaterialField />
        </Pair>
      </Section>
      <Section title="Size">
        <Pair>
          <MeasureField id="width" />
          <MeasureField id="depth" />
          <MeasureField id="thickness" />
        </Pair>
      </Section>
      <Placement>
        <MeasureField id="elevation" />
        <Anchor />
      </Placement>
    </>
  );
}
/** Moves with the house, or stays on the plot when the house moves. */
function Anchor(): ReactElement {
  const { element, edit } = useSelected();
  return (
    <Segments
      label="Position relative to"
      value={element.architecture?.anchor}
      options={[
        { id: 'building', label: 'House' },
        { id: 'site', label: 'Plot' },
      ]}
      change={(anchor) =>
        edit((e) =>
          e.architecture ? { ...e, architecture: { ...e.architecture, anchor } } : e,
        )
      }
    />
  );
}
