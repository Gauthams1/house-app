import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useBuildingCommand } from '@house/editor-react';
import { useWorkspace } from '@house/editor-react';
export function LevelActions({ remove }: { remove: () => void }): ReactElement {
  const { activeLevel } = useWorkspace();
  const command = useBuildingCommand();
  return (
    <>
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'level-add', kind: 'upper' });
        }}
      >
        Add floor
      </Button>
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'level-add', kind: 'basement' });
        }}
      >
        Add basement
      </Button>
      <Button
        type="button"
        onClick={(): void => {
          command({ type: 'level-copy', id: activeLevel });
        }}
      >
        Duplicate floor
      </Button>
      <Button type="button" disabled={activeLevel === 'G'} onClick={remove}>
        Delete floor…
      </Button>
    </>
  );
}
