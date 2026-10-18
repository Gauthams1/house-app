import { Input } from '@house/ui';
import type { ReactElement } from 'react';
import type { Opening } from '@house/project-model';
export function DoorNumberFields({
  opening,
  change,
}: {
  opening: Opening;
  change: (update: Partial<Opening>) => void;
}): ReactElement {
  return (
    <>
      {(
        [
          'offset',
          'height',
          ...(opening.sill !== undefined ? ['sill' as const] : []),
        ] as const
      ).map((field): ReactElement => (
        <label key={field}>
          {field === 'offset'
            ? 'Offset along wall (m)'
            : field === 'sill'
              ? 'Sill height (m)'
              : 'Opening height (m)'}
          <Input
            key={opening[field]}
            type="number"
            min="0"
            step="0.1"
            defaultValue={opening[field]}
            onBlur={(event): void => {
              change({
                [field]: event.target.value === '' ? NaN : Number(event.target.value),
              });
            }}
          />
        </label>
      ))}
    </>
  );
}
