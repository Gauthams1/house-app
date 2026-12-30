import { useEffect, useEffectEvent } from 'react';
import { useEditorSelection, useTimesShown } from '@house/editor-react';
import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Point } from '@house/project-model';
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
/** Furniture is placed by its centre, doors and windows by one jamb, the rest by a corner. */
function middle(e: Element): Point {
  if (e.kind === 'furniture') return { x: e.x, y: e.y };
  const across = { x: e.width / 2, y: e.depth / 2 };
  return worldPoint(e, e.opening ? { x: 0, y: e.width / 2 } : across);
}
