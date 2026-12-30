import { useCallback, useEffect, useRef, useState } from 'react';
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
}
/** The piece in hand, over the plan, and the short message when it cannot be set down. */
export function PlacingOverlay({ camera, select }: Props): ReactElement {
  const hand = useHand();
  const { readOnly } = useWorkspace();
  const [warning, warn] = useNote();
  const [spoken, tell] = useState('');
  const key = hand ? pieceKey(hand) : '';
  useNewSurroundings();
  useEffect((): void => {
    warn('');
  }, [key, warn]);
  return (
    <>
      {hand && !readOnly ? (
        <PieceInHand
          key={key}
          hand={hand}
          camera={camera}
          select={select}
          warn={warn}
          tell={tell}
        />
      ) : (
        <EmptyFloor />
      )}
      <p className={warning ? 'placing-note' : 'sr-only'} role="status">
        {warning}
      </p>
      <p className="sr-only" role="status">
        {spoken}
      </p>
    </>
  );
}
/** Another piece starts afresh. Another size of the same piece stays where it is held. */
const pieceKey = ({ tool, item, roomId }: Hand): string =>
  [tool, item, roomId].filter(Boolean).join(':');
const SHOWN_FOR = 5000;
/** A message that goes away by itself. The same message again starts the time again. */
function useNote(): [string, (text: string) => void] {
  const [note, setNote] = useState({ text: '' });
  useEffect((): (() => void) => {
    const timer = window.setTimeout(setNote, SHOWN_FOR, { text: '' });
    return (): void => {
      window.clearTimeout(timer);
    };
  }, [note]);
  return [
    note.text,
    useCallback((text: string): void => {
      setNote({ text });
    }, []),
  ];
}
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
