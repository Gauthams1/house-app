import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { Observable, useWorkspace } from '@house/editor-react';
import type { House } from '../inspection/house-issues';
import type { SofaMove } from './sofa-move';
interface Suggestion {
  move: SofaMove;
  /** The model that the move was worked out for. */
  on: House;
}
const waiting = new Observable<Suggestion | null>(null);
export function suggest(suggestion: Suggestion): void {
  waiting.set(suggestion);
}
export function dropSuggestion(): void {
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
