import { useEffect, useEffectEvent } from 'react';
import { isFreeKey, shortcutOf } from './shortcuts';
export type Shortcuts = Record<string, (() => void) | undefined>;
/** Runs an action for its key while the page is on screen, but never while someone types. */
export function useShortcuts(active: boolean, shortcuts: Shortcuts): void {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    const action = isFreeKey(event) ? shortcuts[shortcutOf(event)] : undefined;
    if (!action) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    if (!active) return;
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    window.addEventListener('keydown', listen);
    return (): void => {
      window.removeEventListener('keydown', listen);
    };
  }, [active]);
}
