import { useCallback, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { changeHand, useEditorSelection } from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import type { PlanView } from '../plan-camera';
import { firstHold, showPiece, stepped } from './hold';
import type { Hold, Scene, Shown } from './hold';
import { useHandFocus } from './useHandFocus';
import { handKeys, useLetGo, usePutAway } from './useHandKeys';
import { useHandPointer } from './useHandPointer';
import type { HandPointer } from './useHandPointer';
import { useHandReport } from './useHandReport';
import { useScene, useSetDown } from './useScene';
export interface PlacingProps {
  hand: Hand;
  camera: PlanView;
  select: (id: string) => void;
  /** Says something without showing it. */
  tell: (text: string) => void;
}
interface PieceInHandState {
  root: RefObject<HTMLButtonElement | null>;
  scene: Scene;
  hold: Hold;
  shown: Shown;
  pointer: HandPointer['events'];
  keys: (event: KeyboardEvent) => void;
}
/** Where the piece is, what it would become there, and everything that moves it. */
export function usePieceInHand(props: PlacingProps): PieceInHandState {
  const { hand, camera, tell } = props;
  const root = useRef<HTMLButtonElement>(null);
  const scene = useScene(camera);
  const { element: selected } = useEditorSelection();
  const [hold, setHold] = useState((): Hold => firstHold(hand, scene, selected));
  const shown = useMemo(() => showPiece(hand, hold, scene), [hand, hold, scene]);
  useHandReport(hand, shown, scene, tell);
  useLetGo(!!hand.dragged);
  const controls = useControls(props, { root, scene, hold, shown, setHold });
  return { root, scene, hold, shown, ...controls };
}
interface Held extends Pick<PieceInHandState, 'root' | 'scene' | 'hold' | 'shown'> {
  setHold: (change: Hold | ((hold: Hold) => Hold)) => void;
}
function useControls(
  { hand, camera, select, tell }: PlacingProps,
  { root, scene, hold, shown, setHold }: Held,
): Pick<PieceInHandState, 'pointer' | 'keys'> {
  const focusNext = useHandFocus(root);
  const add = useSetDown({ problem: shown.problem, select, tell });
  const setDown = (piece: Shown): void => {
    focusNext(add(piece));
  };
  const { cancelDrawing, events } = useHandPointer({
    ...{ hand, view: camera, turned: hold.turned, move: setHold },
    setDown: (at): void => {
      setHold({ ...at, from: undefined });
      setDown(showPiece(hand, at, scene));
    },
  });
  usePutAway(
    root,
    useCallback((): boolean => {
      setHold((now): Hold => ({ ...now, from: undefined }));
      return cancelDrawing();
    }, [cancelDrawing, setHold]),
  );
  const keys = handKeys({
    step: (by): void => {
      setHold(stepped(hold, by, shown, scene.floor));
    },
    turn: (): void => {
      if (hand.tool === 'room' || hand.tool === 'void')
        changeHand({ width: hand.depth, depth: hand.width });
      else setHold({ ...hold, turned: (hold.turned + 90) % 360 });
    },
    setDown: (): void => {
      setDown(shown);
    },
  });
  return { pointer: events, keys };
}
