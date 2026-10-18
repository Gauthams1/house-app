import { stagedFieldKey } from './staged-field-key';
import { Input } from '../primitives/input';
import type { ReactElement } from 'react';
interface Props {
  label: string;
  value: number;
  commit: (value: number) => void;
}
export function CommitNumber({ label, value, commit }: Props): ReactElement {
  return (
    <label>
      {label}
      <Input
        type="number"
        step="0.1"
        key={value}
        defaultValue={value}
        onKeyDown={(event): void => {
          stagedFieldKey(event, String(value));
        }}
        onBlur={(e): void => {
          if (Number.isFinite(e.target.valueAsNumber) && e.target.valueAsNumber !== value)
            commit(e.target.valueAsNumber);
          else e.target.value = String(value);
        }}
      />
    </label>
  );
}
