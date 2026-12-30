import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { PlanGhost } from '@house/plan-view';
import type { PlanCamera } from '@house/plan-view';
import { useSuggestion } from './suggestion';
/** Where the suggested piece would stand, over the plan of its floor. */
export function SuggestionGhost({ camera }: { camera: PlanCamera }): ReactElement | null {
  const { move, stale } = useSuggestion();
  const { building, activeLevel } = useWorkspace();
  if (!move || stale) return null;
  const { after } = move;
  const elsewhere = building && (after.levelId ?? 'G') !== activeLevel;
  return elsewhere ? null : <PlanGhost key={after.id} element={after} camera={camera} />;
}
