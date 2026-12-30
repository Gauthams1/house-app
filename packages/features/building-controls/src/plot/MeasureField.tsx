import type { ReactElement } from 'react';
import {
  countEntry,
  measureEntry,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import type { ValueRange } from '@house/editor-state';
import { StagedField } from '@house/ui';
interface Props {
  label: string;
  value: number;
  range: ValueRange;
  /** Uses the value. Returns why it could not, or an empty string. */
  set: (value: number) => string;
  angle?: boolean;
  /** Leaves the unit out where there is no room for it. A title names it instead. */
  bare?: boolean;
}
/** One length or angle, in the units and digits that a person chose. */
export function MeasureField({
  label,
  value,
  range,
  set,
  angle = false,
  bare = false,
}: Props): ReactElement {
  const { readOnly } = useWorkspace();
  const unit = angle ? '°' : undefined;
  const entry = measureEntry({ value, range, set, unit }, usePreferences());
  return (
    <StagedField
      label={label}
      readOnly={readOnly}
      {...entry}
      unit={bare ? '' : entry.unit}
    />
  );
}
type ShareProps = Pick<Props, 'label' | 'value' | 'set'>;
/** How much of something there is, from 0 to 100%. */
export function ShareField({ label, value, set }: ShareProps): ReactElement {
  const { readOnly } = useWorkspace();
  const entry = countEntry({
    ...{ value: Math.round(value * 100), lo: 0, hi: 100, unit: '%' },
    set: (percent): string => set(percent / 100),
  });
  return <StagedField label={label} readOnly={readOnly} {...entry} />;
}
