import { gestureGroups } from '@house/editor-react';
import type { ShortcutKeys } from '@house/editor-react';
/** The single keys or movements in a list such as `Right-click, Shift+F10`. */
export const waysOf = (how: string): string[] => how.split(', ');
/** The action that already uses ⌘ and this key, or nothing. */
export function commandAction(key: string, keys: ShortcutKeys): string | undefined {
  const pressed = `⌘${key.toUpperCase()}`;
  return gestureGroups(keys)
    .flatMap((group) => group.gestures)
    .find(([, how]) => waysOf(how).includes(pressed))?.[0];
}
