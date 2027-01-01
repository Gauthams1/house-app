import { useEffect, useEffectEvent } from 'react';
import { changeAppSession, shortcutOf } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import type { MenuAction } from '@house/desktop-bridge';
import { prepareToClose, runFileOperation } from './file-operations';
import { isAsked, takeStep } from './menu-offer';
/** Takes the value that someone is typing. */
function takeTyped(): void {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
/** Not while a dialog waits for an answer. */
function isReady(): boolean {
  if (isAsked()) return false;
  takeTyped();
  return true;
}
/** What the desktop app asks for: its menu, by mouse or by key, or a window that closes. */
export function useFileMenuEvents(store: EditorStore, create: () => void): void {
  const follow = useEffectEvent((action: MenuAction): void => {
    if (action === 'undo' || action === 'redo') takeStep(store, action);
    else if (action === 'close') {
      takeTyped();
      void prepareToClose(store);
    } else if (!isReady()) return;
    else if (action === 'new') create();
    else if (action === 'settings') changeAppSession({ page: 'settings' });
    else void runFileOperation(store, action);
  });
  useEffect(
    () =>
      window.houseDesktop?.files?.onAction?.((action): void => {
        follow(action);
      }),
    [],
  );
}
/** The same keys in a browser, which has no menu for them. They work while someone types. */
export function useFileKeys(actions: Record<string, () => void>): void {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    const action = event.defaultPrevented ? undefined : actions[shortcutOf(event)];
    if (!action) return;
    event.preventDefault();
    if (isReady()) action();
  });
  useEffect(() => {
    if (window.houseDesktop?.files) return;
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    window.addEventListener('keydown', listen);
    return (): void => {
      window.removeEventListener('keydown', listen);
    };
  }, []);
}
