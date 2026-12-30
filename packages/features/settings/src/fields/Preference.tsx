import { useId } from 'react';
import type { ReactElement } from 'react';
import { Checkbox, ChoiceGroup, CommitNumber, NativeSelect } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { preferenceField } from '../registry/preference-fields';
import type { PreferenceField, PreferenceKey } from '../registry/preference-fields';
import { preferenceOption } from '../registry/preference-option';
import { TextField } from './TextField';
import { usePreferenceChange } from './usePreferenceChange';
import type { PreferenceValue } from './usePreferenceChange';
interface Props {
  name: PreferenceKey;
  disabled?: boolean;
  /** Takes over the change, for a setting that asks first. */
  change?: (value: PreferenceValue) => void;
}
interface ControlProps {
  field: PreferenceField;
  value: PreferenceValue;
  commit: (value: PreferenceValue) => string;
  disabled?: boolean | undefined;
}
/** One preference with the control that suits it. It is saved as soon as it changes. */
export function Preference({ name, disabled, change }: Props): ReactElement {
  const save = usePreferenceChange();
  const field = preferenceField(name);
  const Control = controls[field.control];
  return (
    <Control
      field={field}
      value={usePreferences()[name]}
      disabled={disabled}
      commit={(value): string => {
        if (!change) return save(name, value);
        change(value);
        return '';
      }}
    />
  );
}
const controls: Record<PreferenceField['control'], (p: ControlProps) => ReactElement> = {
  text: ({ field, value, commit, disabled }) => (
    <TextField
      label={field.label}
      value={String(value)}
      length={field.length}
      disabled={disabled}
      commit={commit}
    />
  ),
  number: ({ field, value, commit }) => (
    <CommitNumber
      label={field.label}
      value={Number(value)}
      step={field.limits?.step ?? 'any'}
      commit={commit}
    />
  ),
  choice: ({ field, value, commit }) => (
    <div className="settings-field">
      <span>{field.label}</span>
      <ChoiceGroup
        label={field.label}
        value={String(value)}
        options={options(field)}
        change={commit}
      />
    </div>
  ),
  select: SelectPreference,
  check: ({ field, value, commit, disabled }) => (
    <label className="settings-check">
      <Checkbox
        checked={Boolean(value)}
        disabled={disabled}
        onCheckedChange={(checked): void => {
          commit(checked);
        }}
      />
      {field.label}
    </label>
  ),
};
function SelectPreference({ field, value, commit }: ControlProps): ReactElement {
  const id = useId();
  return (
    <div className="settings-field">
      <label htmlFor={id}>{field.label}</label>
      <NativeSelect
        id={id}
        value={String(value)}
        onChange={(event): void => {
          commit(event.target.value);
        }}
      >
        {options(field).map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
function options(field: PreferenceField): { id: string; label: string }[] {
  return (field.options ?? []).map((id) => ({
    id,
    label: preferenceOption(field.key, id),
  }));
}
