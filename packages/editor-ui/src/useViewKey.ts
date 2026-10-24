import { useEffect } from 'react';
const FOCUSED =
  'input,textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=slider]';
export function useViewKey(key: string, action: () => void): void {
  useEffect((): (() => void) => {
    function handler(event: KeyboardEvent): void {
      if (
        event.key !== key ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (event.target instanceof HTMLElement && event.target.closest(FOCUSED))
      )
        return;
      event.preventDefault();
      action();
    }
    window.addEventListener('keydown', handler);
    return (): void => {
      window.removeEventListener('keydown', handler);
    };
  }, [key, action]);
}
