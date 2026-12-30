import { useEffect, useMemo, useRef } from 'react';
import {
  dismissNotice,
  lengthLabel,
  letGo,
  notify,
  useEditorStore,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { commandErrorCleared, noPlaceReason, pieceSetDown } from '@house/editor-state';
import type { EditorStore, Element, Piece } from '@house/editor-state';
import type { PlanView } from '../plan-camera';
import type { Scene, Shown } from './hold';
import { snapFloor } from './snap-lines';
/** The floor below the piece, read once per change of the model. */
export function useScene(view: PlanView): Scene {
  const { elements, building, activeLevel } = useWorkspace();
  const preferences = usePreferences();
  const floor = useMemo(
    () => snapFloor({ elements, building, activeLevel }),
    [elements, building, activeLevel],
  );
  return useMemo(
    (): Scene => ({
      view,
      floor,
      finish: preferences.defaultFinish,
      length: (metres): string => lengthLabel(metres, preferences),
    }),
    [view, floor, preferences],
  );
}
/** Returns why the piece was refused, or an empty string. */
function issue(store: EditorStore, piece: Piece): string {
  const { revision } = store.getState().workspace;
  store.dispatch(pieceSetDown({ revision, piece }));
  const reason = store.getState().workspace.commandError;
  if (reason) store.dispatch(commandErrorCleared());
  return reason;
}
function addedMessage(e: Element, all: Element[]): string {
  const room = all.find((r): boolean => r.id === e.opening?.roomId);
  if (!room) return `${e.name} added.`;
  return `${e.kind === 'door' ? 'Door' : 'Window'} added to ${room.name}.`;
}
interface Options {
  /** Why the piece cannot be set down where it is now. */
  problem: string;
  select: (id: string) => void;
  /** Says something without showing it. */
  tell: (text: string) => void;
}
/** Adds the piece to the document, selects it and empties the hand; or says why not. */
export function useSetDown({
  problem: now,
  select,
  tell,
}: Options): (shown: Shown) => string {
  const store = useEditorStore();
  const refuse = useRefusal(now);
  return ({ piece, element, problem }): string => {
    const reason = problem || (piece ? issue(store, piece) : noPlaceReason(''));
    if (reason || !element) {
      refuse(reason);
      return '';
    }
    letGo();
    select(element.id);
    tell(addedMessage(element, store.getState().workspace.elements));
    return element.id;
  };
}
/** Shows why the piece was refused, until it is moved out of there or is gone. */
function useRefusal(problem: string): (reason: string) => void {
  const refused = useRef(false);
  useEffect(
    () => (): void => {
      if (refused.current) dismissNotice();
      refused.current = false;
    },
    [problem],
  );
  return (reason): void => {
    refused.current = true;
    notify(reason);
  };
}
