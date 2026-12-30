import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { measureEntry, range } from '@house/editor-react';
import { StagedField } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { Pair } from '../fields/Section';
type Local = NonNullable<Element['attachment']>['local'];
const lengths = range('Enter', -100, 100);
const angles = range('Enter', -360, 360);
const fields = [
  { key: 'x', label: 'Along its width', range: lengths },
  { key: 'y', label: 'Along its depth', range: lengths },
  { key: 'z', label: 'Above it', range: lengths },
  { key: 'rotation', label: 'Turned against it', range: angles, unit: '°' },
] as const;
interface Props {
  local: Local;
  change: (local: Local) => void;
}
/** Where an attached element sits, measured from the element that carries it. */
export function LocalFields({ local, change }: Props): ReactElement {
  const { preferences } = useSelected();
  return (
    <Pair>
      {fields.map(({ key, label, ...measure }) => {
        const set = (typed: number): string => {
          change({ ...local, [key]: typed });
          return '';
        };
        const entry = measureEntry({ value: local[key], set, ...measure }, preferences);
        return <StagedField key={key} label={label} {...entry} />;
      })}
    </Pair>
  );
}
