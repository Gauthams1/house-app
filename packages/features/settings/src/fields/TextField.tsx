import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import { Input, stagedFieldKey } from '@house/ui';
interface Props {
  label: string;
  value: string;
  length?: number | undefined;
  disabled?: boolean | undefined;
  /** Keeps the text, or returns why it cannot be kept. */
  commit: (value: string) => string;
}
/** Text is kept when you leave the field or press Enter; Escape brings the old text back. */
export function TextField({
  label,
  value,
  length,
  disabled,
  commit,
}: Props): ReactElement {
  const id = useId();
  const [error, setError] = useState('');
  function settle(input: HTMLInputElement): void {
    const text = input.value.trim();
    const reason = text === value ? '' : commit(text);
    if (reason || text === value) input.value = value;
    setError(reason && `${label} was not changed. ${reason}`);
  }
  return (
    <div className="settings-field">
      <label htmlFor={id}>{label}</label>
      <Input
        id={id}
        key={value}
        defaultValue={value}
        maxLength={length}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(): void => {
          setError('');
        }}
        onBlur={(event): void => {
          settle(event.currentTarget);
        }}
        onKeyDown={(event): void => {
          stagedFieldKey(event, value);
        }}
      />
      {error && (
        <p className="settings-error" role="alert" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
