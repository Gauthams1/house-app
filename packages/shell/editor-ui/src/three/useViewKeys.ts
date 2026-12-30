import { useShortcuts } from '@house/editor-react';
import type { BuildingView } from '@house/scene';
import { namedViews } from './named-views';
/** Keys 1 to 8 choose a view, F frames it again. */
export function useViewKeys(choose: (view: BuildingView) => void, fit: () => void): void {
  const digits = namedViews.map(({ id }, index): [string, () => void] => [
    String(index + 1),
    (): void => {
      choose(id);
    },
  ]);
  useShortcuts(true, { ...Object.fromEntries(digits), f: fit });
}
const STEP = 1.15;
export function useZoomKeys(zoom: (nearer: number) => void): void {
  const nearer = (): void => {
    zoom(STEP);
  };
  useShortcuts(true, {
    '+': nearer,
    '=': nearer,
    '-': (): void => {
      zoom(1 / STEP);
    },
  });
}
