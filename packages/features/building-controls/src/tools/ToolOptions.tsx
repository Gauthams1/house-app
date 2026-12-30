import type { ReactElement } from 'react';
import {
  changeHand,
  measureEntry,
  range,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { roomSide } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { Button, NativeSelect, StagedField } from '@house/ui';
import { Say } from '../section/Section';
import { floorText } from './linked-floors';
import type { ToolId } from './tools';
import type { BuildTools } from './useBuildTools';
interface Props {
  build: BuildTools;
  selected: Element | undefined;
  /** Opens the values of the selected element. */
  inspect: () => void;
}
/** What the chosen tool needs to know, and the button that puts its piece in hand. */
export function ToolOptions(props: Props): ReactElement {
  const { build } = props;
  switch (build.chosen) {
    case 'room':
      return <RoomOptions build={build} />;
    case 'wall':
      return <WallOptions {...props} />;
    case 'door':
    case 'window':
      return <OpeningOptions build={build} kind={build.chosen} />;
    case 'stair':
    case 'ramp':
      return <LinkOptions build={build} kind={build.chosen} />;
    default:
      return <Say>Choose a part, then click the drawing to set it down.</Say>;
  }
}
interface PickUpProps {
  build: BuildTools;
  tool: ToolId;
  children: string;
}
/** Puts the piece in hand, or away again. Dragging it onto the drawing works as well. */
function PickUp({ build, tool, children }: PickUpProps): ReactElement {
  return (
    <div className="build-actions">
      <Button variant={build.hand ? 'secondary' : 'default'} {...build.source(tool)}>
        {build.hand ? 'Cancel' : children}
      </Button>
    </div>
  );
}
const side = range('A room can be', roomSide.min, roomSide.max);
function RoomOptions({ build }: Pick<Props, 'build'>): ReactElement {
  const preferences = usePreferences();
  const first = useWorkspace().elements.length === 0;
  const { room, resize } = build;
  const entry = (key: keyof typeof room): ReturnType<typeof measureEntry> =>
    measureEntry(
      {
        ...{ value: room[key], range: side },
        set: (value): string => {
          resize({ [key]: value });
          return '';
        },
      },
      preferences,
    );
  return (
    <>
      <div className="build-pair">
        <StagedField label="Width" {...entry('width')} />
        <StagedField label="Depth" {...entry('depth')} />
      </div>
      <PickUp build={build} tool="room">
        {first ? 'Draw the first room' : 'Add room'}
      </PickUp>
    </>
  );
}
function WallOptions({ selected, inspect }: Props): ReactElement {
  return (
    <>
      <Say>
        Walls follow the room outline. Select a room to set thickness and finishes. For a
        wall on its own, use Wall under Elements.
      </Say>
      <div className="build-actions">
        <Button
          variant="secondary"
          disabled={selected?.kind !== 'room'}
          onClick={inspect}
        >
          Edit properties
        </Button>
      </div>
    </>
  );
}
interface OpeningProps {
  build: BuildTools;
  kind: 'door' | 'window';
}
function OpeningOptions({ build, kind }: OpeningProps): ReactElement {
  if (!build.usable(kind))
    return <Say>Add a room first. Doors and windows sit in its walls.</Say>;
  return (
    <>
      <Say>
        It snaps to the nearest wall. Set its size on the drawing or in Selection.
      </Say>
      <PickUp build={build} tool={kind}>
        {`Add ${kind}`}
      </PickUp>
    </>
  );
}
interface LinkProps {
  build: BuildTools;
  kind: 'stair' | 'ramp';
}
function LinkOptions({ build, kind }: LinkProps): ReactElement {
  const preferences = usePreferences();
  if (!build.usable(kind))
    return <Say>Add another floor first, so there is somewhere to lead.</Say>;
  return (
    <>
      <label className="build-field">
        Connect to floor
        <NativeSelect
          value={build.to}
          onChange={(event): void => {
            changeHand({ to: event.target.value });
          }}
        >
          {build.floors.map((floor) => (
            <option key={floor.id} value={floor.id}>
              {floorText(floor, preferences)}
            </option>
          ))}
        </NativeSelect>
      </label>
      <PickUp build={build} tool={kind}>
        {kind === 'stair' ? 'Add stairs' : 'Add ramp'}
      </PickUp>
    </>
  );
}
