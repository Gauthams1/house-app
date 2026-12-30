import type { Preferences } from '@house/editor-state';
/** The keys that the Keyboard page can change. */
export type ShortcutKeys = Pick<Preferences, 'undoKey' | 'redoKey' | 'assetKey'>;
/** What you can do under one heading, and the keys or the movement for it. */
export interface GestureGroup {
  title: string;
  gestures: (readonly [what: string, how: string])[];
}
/**
 * Everything the app answers to, and nothing else. The keys live in `useEditorShortcuts`,
 * `useViewKey`, the plan and 3D events and the desktop file menu: a key that is added or
 * taken away there changes here too. Several ways to do one thing are split by a comma.
 */
export function gestureGroups(keys: ShortcutKeys): GestureGroup[] {
  const command = (key: string): string => `⌘${key.toUpperCase()}`;
  return [
    {
      title: 'Editing',
      gestures: [
        ['Undo', command(keys.undoKey)],
        ['Redo', command(keys.redoKey)],
        ['Show or hide library', command(keys.assetKey)],
        ['Select', 'Enter'],
        ['Open element menu', 'Shift+F10'],
        ['Cancel or close', 'Escape'],
        ['Move an element', '⌘-drag'],
        ['Move without snapping', '⌥⌘-drag'],
      ],
    },
    {
      title: 'Plan and navigation',
      gestures: [
        ['Fit view', 'F'],
        ['Previous / next floor', '⌘[, ⌘]'],
        ['Move the view', 'Drag'],
        ['Zoom', 'Wheel'],
      ],
    },
    {
      title: '3D views',
      gestures: [
        ['Orbit', 'Drag'],
        ['Pan', 'Right-drag'],
        ['Zoom', 'Wheel'],
        ['Fit view', 'F'],
      ],
    },
    {
      title: 'Project files · desktop',
      gestures: [
        ['Open', '⌘O'],
        ['Save', '⌘S'],
        ['Save as', '⇧⌘S'],
      ],
    },
  ];
}
/** The single keys or movements in a list such as `⌘[, ⌘]`. */
export const waysOf = (how: string): string[] => how.split(', ');
/** The action that already uses ⌘ and this key, or nothing. */
export function commandAction(key: string, keys: ShortcutKeys): string | undefined {
  const pressed = `⌘${key.toUpperCase()}`;
  return gestureGroups(keys)
    .flatMap((group) => group.gestures)
    .find(([, how]) => waysOf(how).includes(pressed))?.[0];
}
