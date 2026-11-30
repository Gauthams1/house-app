import { Input, stagedFieldKey } from '@house/ui';
import type { ReactElement } from 'react';
interface Props {
  value: string | number;
  change: (value: string | number) => void;
}
export function PreferenceValue({ value, change }: Props): ReactElement {
  function commit(input: HTMLInputElement): void {
    const next = typeof value === 'number' ? input.valueAsNumber : input.value;
    if (typeof next === 'number' && !Number.isFinite(next)) input.value = String(value);
    else if (next !== value) change(next);
  }
  return (
    <Input
      key={String(value)}
      type={typeof value === 'number' ? 'number' : 'text'}
      step={typeof value === 'number' ? 'any' : undefined}
      defaultValue={String(value)}
      onBlur={(event): void => {
        commit(event.target);
      }}
      onKeyDown={(event): void => {
        stagedFieldKey(event, String(value));
      }}
    />
  );
}
