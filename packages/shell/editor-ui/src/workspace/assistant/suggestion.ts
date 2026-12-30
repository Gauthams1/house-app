import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import {
  changeAppSession,
  Observable,
  putAway,
  useEditorStore,
  useWorkspace,
} from '@house/editor-react';
import { drawnCorner, movedTo } from '@house/project-model';
import { useElementEdit } from '@house/properties-panel';
import type { House } from '../inspection/house-issues';
import { sofaMove } from './sofa-move';
import type { SofaMove } from './sofa-move';
interface Suggestion {
  move: SofaMove;
  /** The model that the move was worked out for. */
  on: House;
}
const waiting = new Observable<Suggestion | null>(null);
function dropSuggestion(): void {
  waiting.set(null);
}
/** Undo brings back an equal model in other objects. */
function isSame(a: House, b: House): boolean {
  if (a.elements === b.elements && a.building === b.building) return true;
  const text = ({ elements, building }: House): string =>
    JSON.stringify([elements, building]);
  return text(a) === text(b);
}
/** The move that waits for an answer, and whether the model changed in the meantime. */
export function useSuggestion(): { move: SofaMove | undefined; stale: boolean } {
  const suggestion = useSyncExternalStore(waiting.subscribe, waiting.get, waiting.get);
  const { elements, building, past, future, readOnly } = useWorkspace();
  const stale = useMemo(
    () => suggestion !== null && !isSame(suggestion.on, { elements, building }),
    [suggestion, elements, building],
  );
  // Without a history another project was opened, and the move means nothing there.
  const elsewhere = stale && past.length + future.length === 0;
  useEffect(() => {
    if (elsewhere) dropSuggestion();
  }, [elsewhere]);
  return { move: readOnly || elsewhere ? undefined : suggestion?.move, stale };
}
export interface SofaSample {
  /** The move that waits for an answer. */
  move: SofaMove | undefined;
  stale: boolean;
  /** What could be suggested now, if anything. */
  next: SofaMove | undefined;
  /** What happened last, or why it could not happen. */
  note: string;
  problem: string;
  preview: () => void;
  apply: () => void;
  reject: () => void;
}
/** Works out the sample, shows it on the plan and applies it as one step of Undo. */
export function useSofaSample(): SofaSample {
  const { elements, building, activeLevel, readOnly } = useWorkspace();
  const { move, stale } = useSuggestion();
  const [said, say] = useState({ note: '', problem: '', on: elements });
  const store = useEditorStore();
  const edit = useElementEdit(move?.before.id ?? '');
  const next = useMemo(
    () => (readOnly ? undefined : sofaMove({ elements, building }, activeLevel)),
    [elements, building, activeLevel, readOnly],
  );
  return {
    move,
    stale,
    next,
    // After the next change, such as Undo, it is no longer true.
    note: said.on === elements ? said.note : '',
    problem: said.on === elements ? said.problem : '',
    preview: (): void => {
      if (!next) return;
      const floor = next.before.levelId ?? 'G';
      putAway();
      changeAppSession({ view: 'plan', selected: '' });
      if (building && floor !== activeLevel) store.dispatch(activeLevelChanged(floor));
      waiting.set({ move: next, on: { elements, building } });
      say({ note: '', problem: '', on: elements });
    },
    apply: (): void => {
      if (!move || stale) return;
      const problem = edit((e, all) => movedTo(e, drawnCorner(move.after), all));
      const note = problem ? '' : `${move.before.name} moved. Undo puts it back.`;
      say({ note, problem, on: store.getState().workspace.elements });
      if (!problem) dropSuggestion();
    },
    reject: dropSuggestion,
  };
}
