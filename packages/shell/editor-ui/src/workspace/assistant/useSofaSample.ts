import { useMemo, useState } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import {
  changeAppSession,
  putAway,
  useEditorStore,
  useWorkspace,
} from '@house/editor-react';
import { drawnCorner, movedTo } from '@house/project-model';
import { useElementEdit } from '@house/properties-panel';
import { sofaMove } from './sofa-move';
import type { SofaMove } from './sofa-move';
import { dropSuggestion, suggest, useSuggestion } from './suggestion';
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
      suggest({ move: next, on: { elements, building } });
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
