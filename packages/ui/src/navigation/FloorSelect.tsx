import type { ReactElement } from 'react';
import { NativeSelect } from '../primitives/native-select';
interface FloorOption {
  id: string;
  name: string;
  elevation: number;
}
interface Props {
  label: string;
  levels: readonly FloorOption[];
  value: string;
  change: (id: string) => void;
}
export function FloorSelect({ label, levels, value, change }: Props): ReactElement {
  return (
    <label>
      {label}
      <NativeSelect
        aria-label={label}
        value={value}
        onChange={(event): void => {
          change(event.target.value);
        }}
      >
        {levels.map((level): ReactElement => (
          <option key={level.id} value={level.id}>
            {level.name} · {level.elevation.toFixed(2)} m
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
