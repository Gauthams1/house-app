import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { Opening } from '@house/project-model';
export function DoorSwingFields({
  opening,
  change,
}: {
  opening: Opening;
  change: (update: Partial<Opening>) => void;
}): ReactElement {
  return (
    <>
      <label>
        Hinge
        <NativeSelect
          value={opening.hinge}
          onChange={(event): void => {
            const hinge = event.target.value;
            if (hinge === 'left' || hinge === 'right') change({ hinge });
          }}
        >
          <option>left</option>
          <option>right</option>
        </NativeSelect>
      </label>
      <label>
        Swing
        <NativeSelect
          value={opening.swing}
          onChange={(event): void => {
            const swing = event.target.value;
            if (swing === 'in' || swing === 'out') change({ swing });
          }}
        >
          <option>in</option>
          <option>out</option>
        </NativeSelect>
      </label>
    </>
  );
}
