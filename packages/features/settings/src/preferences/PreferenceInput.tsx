import { PreferenceValue } from './PreferenceValue';
import { Checkbox } from '@house/ui';
import { NativeSelect } from '@house/ui';
import { preferenceOption } from '../registry/preference-option';
import type { ReactElement } from 'react';
import type { PreferenceField } from '../registry/preference-fields';
interface Props {
  field: PreferenceField;
  value: string | number | boolean;
  change: (value: string | number | boolean) => void;
}
export function PreferenceInput({ field, value, change }: Props): ReactElement {
  if (typeof value === 'boolean')
    return (
      <label>
        <Checkbox
          checked={value}
          onCheckedChange={(event): void => {
            change(event);
          }}
        />
        {field.label}
      </label>
    );
  return (
    <label>
      {field.label}
      {field.options ? (
        <NativeSelect
          value={String(value)}
          onChange={(event): void => {
            change(event.target.value);
          }}
        >
          {field.options.map((option): ReactElement => (
            <option key={option} value={option}>
              {preferenceOption(field.key, option)}
            </option>
          ))}
        </NativeSelect>
      ) : (
        <PreferenceValue value={value} change={change} />
      )}
    </label>
  );
}
