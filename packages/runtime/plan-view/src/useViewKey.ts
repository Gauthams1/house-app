import { useEffect, useEffectEvent } from 'react';
const FOCUSED =
  'input,textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=slider]';
/** Runs an action for any of these keys while the drawing is open and nobody types. */
export function useViewKey(keys: string, action: () => void): void {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (event.key.length !== 1 || !keys.includes(event.key)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target instanceof HTMLElement && event.target.closest(FOCUSED)) return;
    event.preventDefault();
    action();
  });
  useEffect((): (() => void) => {
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    window.addEventListener('keydown', listen);
    return (): void => {
      window.removeEventListener('keydown', listen);
    };
  }, []);
}
