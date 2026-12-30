import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { letGo, putAway, useHand, useWorkspace } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { PlanView } from '../plan-camera';
import { EmptyFloor } from './EmptyFloor';
import { PieceInHand } from './PieceInHand';
interface Props {
  /** The camera of the plan below. The plan itself is never drawn again from here. */
  camera: PlanView;
  select: (id: string) => void;
  /** Puts a room in the hand, for a floor that has none. */
  addRoom: () => void;
}
/** The piece in hand, over the plan. With empty hands, what to do on an empty floor. */
export function PlacingOverlay({ camera, select, addRoom }: Props): ReactElement {
  const hand = useHand();
  const { readOnly } = useWorkspace();
  const [spoken, tell] = useState('');
  useNewSurroundings();
  return (
    <>
      {hand && !readOnly ? (
        <PieceInHand
          key={pieceKey(hand)}
          hand={hand}
          camera={camera}
          select={select}
          tell={tell}
        />
      ) : (
        <EmptyFloor addRoom={addRoom} />
      )}
      <p className="sr-only" role="status">
        {spoken}
      </p>
    </>
  );
}
/** Another piece starts afresh. Another size of the same piece stays where it is held. */
const pieceKey = ({ tool, item, roomId }: Hand): string =>
  [tool, item, roomId].filter(Boolean).join(':');
/** What is in hand belongs to one floor of one project, and to someone who may edit it. */
function useNewSurroundings(): void {
  const { activeLevel, revision, readOnly, past, future } = useWorkspace();
  const opened = past.length + future.length === 0 ? revision : 0;
  const before = useRef({ activeLevel, opened });
  useEffect((): void => {
    const { current } = before;
    const other = opened > 0 && opened !== current.opened;
    if (readOnly || other) putAway();
    else if (activeLevel !== current.activeLevel) letGo();
    before.current = { activeLevel, opened };
  }, [activeLevel, opened, readOnly]);
}
