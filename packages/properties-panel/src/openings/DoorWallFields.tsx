import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { Opening } from '@house/project-model';
import { walls } from '@house/project-model';
import { DoorNumberFields } from './DoorNumberFields';
import { DoorSwingFields } from './DoorSwingFields';
export function DoorWallFields({
  opening,
  change,
}: {
  opening: Opening;
  change: (update: Partial<Opening>) => void;
}): ReactElement {
  return (
    <>
      <label>
        Wall
        <NativeSelect
          value={opening.wall}
          onChange={(event): void => {
            const wall = walls.find((item): boolean => item === event.target.value);
            if (wall) change({ wall });
          }}
        >
          {walls.map((wall): ReactElement => (
            <option key={wall}>{wall}</option>
          ))}
        </NativeSelect>
      </label>
      <DoorNumberFields opening={opening} change={change} />
      <DoorSwingFields opening={opening} change={change} />
    </>
  );
}
