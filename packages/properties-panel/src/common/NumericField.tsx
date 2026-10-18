import { Input, stagedFieldKey } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { unitFactor } from '@house/editor-react';
interface Props {
  element: Element;
  field: 'width' | 'depth' | 'x' | 'y' | 'rotation';
  label: string;
  commit: (element: Element) => void;
}
export function NumericField({ element, field, label, commit }: Props): ReactElement {
  const p = usePreferences();
  const factor = field === 'rotation' ? 1 : unitFactor(p.units);
  const shown = (element[field] * factor).toFixed(Number(p.precision));
  return (
    <label>
      {label} ({field === 'rotation' ? '°' : p.units})
      <Input
        key={`${element.id}-${String(element[field])}-${p.units}-${p.precision}`}
        type="number"
        step={field === 'rotation' ? 15 : 10 ** -Number(p.precision)}
        defaultValue={shown}
        onKeyDown={(event): void => {
          stagedFieldKey(event, shown);
        }}
        onBlur={(event): void => {
          if (event.target.value === '') {
            commit({ ...element, [field]: NaN });
            return;
          }
          const value = Number(event.target.value);
          if (value !== Number(shown)) commit({ ...element, [field]: value / factor });
        }}
      />
    </label>
  );
}
