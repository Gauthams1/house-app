import { NumericField } from './NumericField';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
type Field = 'width' | 'depth' | 'x' | 'y' | 'rotation';
interface Props {
  element: Element;
  commit: (element: Element) => string;
}
const labels: Record<Field, string> = {
  width: 'Width',
  depth: 'Depth',
  x: 'X position',
  y: 'Y position',
  rotation: 'Rotation',
};
export function NumericFields({ element, commit }: Props): ReactElement {
  const fields: Field[] =
    element.kind === 'door'
      ? ['width', 'depth']
      : ['width', 'depth', 'x', 'y', 'rotation'];
  return (
    <div className="numeric-fields">
      {fields.map((field): ReactElement => (
        <NumericField
          key={field}
          element={element}
          field={field}
          label={labels[field]}
          commit={commit}
        />
      ))}
    </div>
  );
}
