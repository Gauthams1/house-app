import { useState } from 'react';
import type { ReactElement } from 'react';
import { sortedFloors, useWorkspace } from '@house/editor-react';
import type { Floor } from '@house/editor-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Icon,
  IconButton,
  RenameDialog,
} from '@house/ui';
import type { IconName } from '@house/ui';
import { DeleteFloor } from './DeleteFloor';
import { elevationText } from './elevation-text';
import { useFloorActions } from './useFloorActions';
/** What can be done with the current floor, and where new floors come from. */
export function FloorMenu(): ReactElement | null {
  const { building, activeLevel } = useWorkspace();
  const [asked, setAsked] = useState<'rename' | 'delete' | null>(null);
  const { rename } = useFloorActions();
  const floors = building ? sortedFloors(building) : [];
  const floor = floors.find((l) => l.id === activeLevel);
  if (!floor) return null;
  const close = (): void => {
    setAsked(null);
  };
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <IconButton icon="more" label="Floor options" className="floor-options" />
          }
        />
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <b className="floor-menu-name">{floor.name}</b>{' '}
              {elevationText(floor.elevation)}
            </DropdownMenuLabel>
            <FloorItems floor={floor} floors={floors} ask={setAsked} />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {asked === 'rename' && (
        <RenameDialog
          title="Rename floor"
          label="Floor name"
          name={floor.name}
          maxLength={80}
          rename={rename}
          close={close}
        />
      )}
      {asked === 'delete' && <DeleteFloor floor={floor} floors={floors} close={close} />}
    </>
  );
}
interface ItemsProps {
  floor: Floor;
  floors: Floor[];
  ask: (what: 'rename' | 'delete') => void;
}
function FloorItems({ floor, floors, ask }: ItemsProps): ReactElement {
  const { readOnly } = useWorkspace();
  const { add } = useFloorActions();
  const item = (icon: IconName, label: string, act: () => void): ReactElement => (
    <DropdownMenuItem disabled={readOnly} onClick={act}>
      <Icon name={icon} />
      {label}
    </DropdownMenuItem>
  );
  return (
    <>
      {item('rename', 'Rename…', () => {
        ask('rename');
      })}
      {item('duplicate', 'Duplicate floor', () => {
        add({ type: 'level-copy', id: floor.id });
      })}
      <DropdownMenuSeparator />
      {item('floor-above', `Add floor above ${floors.at(-1)?.name ?? ''}`, () => {
        add({ type: 'level-add', kind: 'upper' });
      })}
      {item('floor-below', `Add floor below ${floors[0]?.name ?? ''}`, () => {
        add({ type: 'level-add', kind: 'basement' });
      })}
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        disabled={readOnly || floor.kind === 'ground'}
        onClick={(): void => {
          ask('delete');
        }}
      >
        <Icon name="delete" />
        {floor.kind === 'ground' ? 'Can’t delete the ground floor' : 'Delete floor…'}
      </DropdownMenuItem>
    </>
  );
}
