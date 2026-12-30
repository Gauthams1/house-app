import type { ReactElement } from 'react';
import { measureEntry, measureText } from '@house/editor-react';
import { StagedField } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { measures } from '../edit/measures';
import type { MeasureId } from '../edit/measures';
import { rangeOf } from '../edit/ranges';
import { Reading } from './Section';
interface Props {
  id: MeasureId;
  /** Shows the number as text, because something else decides it. */
  fixed?: boolean;
}
/** One number of the selected element, in the units and digits a person chose. */
export function MeasureField({ id, fixed = false }: Props): ReactElement {
  const { element, elements, building, preferences, readOnly, edit } = useSelected();
  const { label, unit, read, write } = measures[id];
  const value = read(element, elements);
  if (readOnly || fixed) {
    const text = measureText(value, unit ?? preferences.units, preferences);
    return <Reading label={label} value={text} />;
  }
  const range = rangeOf(id, element, { elements, building });
  const set = (typed: number): string => edit((e, all) => write(e, typed, all));
  return (
    <StagedField
      label={label}
      {...measureEntry({ value, range, set, unit }, preferences)}
    />
  );
}
