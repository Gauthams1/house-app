import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { useWorkspace, useBuildingCommand } from '@house/editor-react';
export function VoidHostField({ element: e }: { element: Element }): ReactElement {
  const state = useWorkspace();
  const command = useBuildingCommand();
  return (
    <label>
      Host slab room
      <NativeSelect
        value={e.roomId ?? ''}
        onChange={(ev): void => {
          command({ type: 'element', element: { ...e, roomId: ev.target.value } });
        }}
      >
        {state.elements
          .filter((r): boolean => r.kind === 'room' && r.levelId === e.levelId)
          .map((r): ReactElement => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
      </NativeSelect>
    </label>
  );
}
