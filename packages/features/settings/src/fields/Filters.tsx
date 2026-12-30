import { useId } from 'react';
import type { ReactElement } from 'react';
import { Checkbox, Icon, Input, NativeSelect } from '@house/ui';
interface FilterProps<T> {
  label: string;
  value: T;
  change: (value: T) => void;
}
/** Looks through a list while you type. */
export function SearchField({ label, value, change }: FilterProps<string>): ReactElement {
  const id = useId();
  return (
    <div className="settings-field">
      <label htmlFor={id}>{label}</label>
      <span className="settings-search">
        <Icon name="find" />
        <Input
          id={id}
          type="search"
          value={value}
          onChange={(event): void => {
            change(event.target.value);
          }}
        />
      </span>
    </div>
  );
}
interface SelectProps extends FilterProps<string> {
  options: (string | [value: string, text: string])[];
  /** Text of the first option, which leaves nothing out. */
  all?: string;
}
export function FilterSelect({
  label,
  value,
  change,
  options,
  all,
}: SelectProps): ReactElement {
  const id = useId();
  return (
    <div className="settings-field">
      <label htmlFor={id}>{label}</label>
      <NativeSelect
        id={id}
        value={value}
        onChange={(event): void => {
          change(event.target.value);
        }}
      >
        {all && <option value="">{all}</option>}
        {options.map((option) => {
          const [key, text] = typeof option === 'string' ? [option, option] : option;
          return (
            <option key={key} value={key}>
              {text}
            </option>
          );
        })}
      </NativeSelect>
    </div>
  );
}
export function FilterCheck({
  label,
  value,
  change,
}: FilterProps<boolean>): ReactElement {
  return (
    <label className="settings-check">
      <Checkbox checked={value} onCheckedChange={change} />
      {label}
    </label>
  );
}
