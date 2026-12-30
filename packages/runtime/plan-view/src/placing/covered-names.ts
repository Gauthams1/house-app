import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Box } from '@house/project-model';
import type { Scene } from './hold';
interface Name {
  label: Element;
  box: Box;
}
/** Where the room names are, in pixels from the top left of the drawing. */
function readNames(root: HTMLElement): Name[] {
  const { left, top } = root.getBoundingClientRect();
  const labels = root
    .closest('.plan-surface')
    ?.querySelectorAll('.plan-labels > g:not(.key)');
  return Array.from(labels ?? []).map((label): Name => {
    const b = label.getBoundingClientRect();
    return {
      label,
      box: {
        x: b.left - left,
        y: b.top - top,
        right: b.right - left,
        bottom: b.bottom - top,
      },
    };
  });
}
const meet = (a: Box, b: Box): boolean =>
  a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
/**
 * Hides the names of the rooms that the piece lies over. The names belong to the plan,
 * which is not drawn again for this: they only get a mark that the stylesheet reads.
 */
export function useCoveredNames(
  root: RefObject<HTMLElement | null>,
  cover: Box | undefined,
  /** The names are read again when this changes: the camera, the floor or the units. */
  scene: Scene,
): void {
  const names = useRef<Name[]>([]);
  useLayoutEffect((): (() => void) => {
    names.current = root.current ? readNames(root.current) : [];
    return (): void => {
      for (const { label } of names.current) label.removeAttribute('data-covered');
    };
  }, [root, scene]);
  useLayoutEffect((): void => {
    for (const { label, box } of names.current)
      label.toggleAttribute('data-covered', !!cover && meet(box, cover));
  }, [cover, scene]);
}
