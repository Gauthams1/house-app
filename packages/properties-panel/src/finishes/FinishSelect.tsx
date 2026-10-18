import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
export function FinishSelect({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}): ReactElement {
  return (
    <label>
      {label}
      <NativeSelect
        value={value}
        onChange={(e): void => {
          change(e.target.value);
        }}
      >
        {['plaster', 'brick', 'concrete', 'timber', 'stone', 'glass'].map(
          (finish): ReactElement => (
            <option key={finish}>{finish}</option>
          ),
        )}
      </NativeSelect>
    </label>
  );
}
