import { useMemo, useRef, useState } from 'react';
import { changedElements } from '@house/project-model';
import type { Point } from '@house/project-model';
import { spatialGestureCommitted } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useEditorStore, useVisibleWorkspace } from '@house/editor-react';
import { fits, refusal } from '../figures/apply-figure';
import type { Floor } from '../figures/element-figures';
import { wallRuns } from '../geometry/wall-runs';
import { slideOpening } from './slide-opening';
import { isInPlace, moveBy, stepBy } from './snap';
import type { Guide, Placement } from './snap';
/** An element on its way to another place. Nothing of this is in the document yet. */
export interface Held {
  from: Element;
  next: Element;
  guides: Guide[];
  /** The arrow keys move it, not the pointer. */
  byKeys: boolean;
  /** The open floor as it looks with the element there. */
  elements: Element[];
  /** Why it cannot be set down there. */
  reason: string | undefined;
}
export interface Move {
  held: Held | undefined;
  /** Why the last move was put back or refused. */
  note: string;
  /** Holds an element this far from where it stands, in metres. */
  carry: (e: Element, by: Point, free: boolean) => void;
  /** Moves it on from where it is held. A step that is not possible is refused. */
  nudge: (e: Element, by: Point) => void;
  /** Ends the move: one step to undo. */
  setDown: () => void;
  putBack: () => void;
  say: (note: string) => void;
}
export function useMove(scale: number): Move {
  const { elements, building, revision, readOnly } = useVisibleWorkspace();
  const store = useEditorStore();
  const floor = useMemo(
    (): Floor => ({ elements, building, runs: wallRuns(elements) }),
    [elements, building],
  );
  const [held, setHeld] = useState<Held>();
  const [note, say] = useState('');
  // Events can follow each other faster than the drawing is rendered.
  const live = useRef<Held | undefined>(undefined);
  const hold = (next: Held | undefined): void => {
    live.current = next;
    setHeld(next);
  };
  return {
    held,
    note,
    say,
    putBack: (): void => {
      hold(undefined);
    },
    carry: (e, by, free): void => {
      if (readOnly) return;
      const place = (e.opening ? slideOpening : moveBy)(e, by, { floor, scale, free });
      if (!isInPlace(place.next, live.current?.next))
        hold({ ...heldAt(e, place, floor), byKeys: false });
    },
    nudge: (e, by): void => {
      if (readOnly) return;
      const { from = e, next = e } = live.current ?? {};
      const after = heldAt(from, { next: stepBy(next, by, floor), guides: [] }, floor);
      say(after.reason ?? '');
      if (!after.reason && !isInPlace(after.next, next)) hold({ ...after, byKeys: true });
    },
    setDown: (): void => {
      const run = live.current;
      if (!run) return;
      hold(undefined);
      if (isInPlace(run.next, run.from)) return;
      const { elements: all } = store.getState().workspace;
      const isPossible = !run.reason && fits(run.next, all, building);
      if (isPossible)
        store.dispatch(spatialGestureCommitted({ revision, element: run.next }));
      else say(run.reason ?? refusal(run.from));
    },
  };
}
function heldAt(
  from: Element,
  { next, guides }: Placement,
  { elements, building }: Floor,
): Omit<Held, 'byKeys'> {
  const reason = fits(next, elements, building) ? undefined : refusal(from);
  return { from, next, guides, reason, elements: floorWith(elements, next) };
}
/** The floor with one element somewhere else, and with what follows it. */
function floorWith(elements: Element[], next: Element): Element[] {
  const before = new Map(elements.map((e) => [e.id, e]));
  try {
    return changedElements(elements, next).map((e) => {
      const old = before.get(e.id);
      // What stays the same keeps its identity, so it is not drawn again.
      return old && isInPlace(e, old) ? old : e;
    });
  } catch {
    return elements.map((e) => (e.id === next.id ? next : e));
  }
}
