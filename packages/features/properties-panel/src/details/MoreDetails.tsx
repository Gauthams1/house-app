import type { ReactElement } from 'react';
import { Icon } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { ElementLink } from '../fields/LinkRow';
import { MeasureField } from '../fields/MeasureField';
import { Facts, Pair } from '../fields/Section';
import { MaterialField } from '../finishes/MaterialField';
import { sizeText } from '../panel/floor-facts';
import { Relationships } from '../relationships/Relationships';
import { countOfType, licenceOf, typeName } from './element-type';
import { relatedElements } from './related';
export interface Fold {
  open: boolean;
  toggle: () => void;
}
/** What is rarely needed: further fields, facts, related elements and attachments. */
export function MoreDetails({ fold }: { fold: Fold }): ReactElement {
  return (
    <section className="sel-part">
      <button
        type="button"
        className="sel-fold"
        aria-expanded={fold.open}
        onClick={fold.toggle}
      >
        <Icon name="chevron-right" />
        More details
      </button>
      {fold.open && <Details />}
    </section>
  );
}
function Details(): ReactElement {
  const { element, elements, preferences } = useSelected();
  const related = relatedElements(element, elements);
  return (
    <>
      <FurtherFields />
      <Facts
        facts={[
          ['Type', typeName(element, (size) => sizeText(size, preferences))],
          ['In this project', `${String(countOfType(element, elements))} of this type`],
          ['ID', element.id],
          ['Licence', licenceOf(element)],
        ]}
      />
      {related.length > 0 && (
        <div>
          <h5>Related elements</h5>
          {related.map(({ element: other, note }) => (
            <ElementLink key={other.id} element={other} note={note} />
          ))}
        </div>
      )}
      <Relationships />
    </>
  );
}
function FurtherFields(): ReactElement | null {
  const { kind, opening } = useSelected().element;
  if (kind === 'room')
    return (
      <Pair>
        <MeasureField id="rotation" />
      </Pair>
    );
  if (kind === 'void')
    return (
      <Pair>
        <MeasureField id="thickness" />
        <MaterialField />
      </Pair>
    );
  if (!opening) return null;
  return <Pair>{kind === 'door' ? <DoorFields /> : <WindowPlace />}</Pair>;
}
function DoorFields(): ReactElement {
  return (
    <>
      <MeasureField id="sill" />
      <MeasureField id="depth" />
    </>
  );
}
/** The wall decides where a window is, so these are only to read. */
function WindowPlace(): ReactElement {
  return (
    <>
      <MeasureField id="x" fixed />
      <MeasureField id="y" fixed />
      <MeasureField id="rotation" fixed />
    </>
  );
}
