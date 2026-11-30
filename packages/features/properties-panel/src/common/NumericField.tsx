import { CommitNumber } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { usePreferences, unitFactor } from '@house/editor-react';
interface Props {
  element: Element;
  field: 'width' | 'depth' | 'x' | 'y' | 'rotation';
  label: string;
  /** Returns an empty string when applied, otherwise the rejection reason. */
  commit: (element: Element) => string;
}
export function NumericField({ element, field, label, commit }: Props): ReactElement {
  const p = usePreferences();
  const factor = field === 'rotation' ? 1 : unitFactor(p.units);
  const unit = field === 'rotation' ? '°' : p.units;
  const shown = (element[field] * factor).toFixed(Number(p.precision));
  return (
    <CommitNumber
      label={`${label} (${unit})`}
      value={Number(shown)}
      shown={shown}
      step={field === 'rotation' ? 15 : 10 ** -Number(p.precision)}
      identity={`${element.id}|${unit}|${p.precision}`}
      commit={(value): string => commit({ ...element, [field]: value / factor })}
    />
  );
}
