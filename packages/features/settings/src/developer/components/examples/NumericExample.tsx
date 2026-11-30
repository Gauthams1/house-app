import { useState } from 'react';
import type { ReactElement } from 'react';
import { Slider, CommitNumber } from '@house/ui';
export function NumericExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  const [value, setValue] = useState(3.2);
  return (
    <>
      {id === 'number' ? (
        <CommitNumber
          label="Wall height (m)"
          value={value}
          commit={(next): string => {
            if (next < 2 || next > 6) return 'Use a height from 2 m to 6 m.';
            setValue(next);
            return '';
          }}
        />
      ) : (
        <>
          <span>Exposure</span>
          <Slider
            aria-label="Example exposure"
            disabled={disabled}
            min={0}
            max={10}
            step={0.1}
            value={value}
            onValueChange={(next): void => {
              setValue(typeof next === 'number' ? next : (next[0] ?? 0));
            }}
          />
        </>
      )}
      <output aria-live="polite">{value.toFixed(2)} committed</output>
    </>
  );
}
