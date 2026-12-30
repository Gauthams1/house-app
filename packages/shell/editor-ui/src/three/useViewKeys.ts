import { useEffect, useEffectEvent } from 'react';
import type { BuildingView } from '@house/scene';
import { namedViews } from './named-views';
/** Places that take digits and letters for themselves. */
const TYPING =
  'input,textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=slider]';
/** Keys 1 to 8 choose a view, F frames it again. */
export function useViewKeys(choose: (view: BuildingView) => void, fit: () => void): void {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (!free(event)) return;
    const view = namedViews[Number(event.key) - 1];
    if (view) choose(view.id);
    else if (event.key === 'f') fit();
    else return;
    event.preventDefault();
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    window.addEventListener('keydown', listen);
    return (): void => {
      window.removeEventListener('keydown', listen);
    };
  }, []);
}
/** True when nobody else has a use for the key. */
function free(event: KeyboardEvent): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented)
    return false;
  return !(event.target instanceof HTMLElement && event.target.closest(TYPING));
}
