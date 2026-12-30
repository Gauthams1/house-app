import type { WorkspaceState } from '../workspace-types';
import { stepName } from './step-name';
export interface HistoryStep {
  /** Its state in the list of states: 0 is the one before the first step. */
  at: number;
  name: string;
  /** Taken back, the current one, or further back. */
  when: 'undone' | 'now' | 'earlier';
}
/** Every step that is kept, the newest first. Empty when nothing changed yet. */
export function historySteps(state: WorkspaceState): HistoryStep[] {
  const states = [...state.past, state, ...[...state.future].reverse()];
  const now = state.past.length;
  const when = (at: number): HistoryStep['when'] => {
    if (at === now) return 'now';
    return at > now ? 'undone' : 'earlier';
  };
  const steps = states.flatMap((after, at): HistoryStep[] => {
    const before = states[at - 1];
    return before ? [{ at, name: stepName(before, after), when: when(at) }] : [];
  });
  if (!steps.length) return [];
  return [...steps.reverse(), { at: 0, name: 'Before these changes', when: when(0) }];
}
