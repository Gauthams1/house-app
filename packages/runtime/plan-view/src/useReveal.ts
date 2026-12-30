import { useEffect, useEffectEvent } from 'react';
import { useEditorSelection, useTimesShown } from '@house/editor-react';
import { middle } from './geometry/footprint';
import type { PlanCamera } from './usePlanCamera';
/** Brings an element into view that was asked for by name: in Find, the model, the issues. */
export function useReveal({ reveal }: Pick<PlanCamera, 'reveal'>): void {
  const { element } = useEditorSelection();
  const shown = useTimesShown();
  const show = useEffectEvent((): void => {
    if (element) reveal(middle(element));
  });
  useEffect(
    () =>
      shown
        ? onceLaidOut((): void => {
            show();
          })
        : undefined,
    [shown],
  );
}
/** A tray may open together with the element. Then the drawing gets its size a frame later. */
function onceLaidOut(act: () => void): () => void {
  let frame = requestAnimationFrame((): void => {
    frame = requestAnimationFrame(act);
  });
  return (): void => {
    cancelAnimationFrame(frame);
  };
}
