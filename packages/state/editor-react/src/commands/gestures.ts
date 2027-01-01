import type { Preferences } from '@house/editor-state';
/** The keys that Settings → Shortcuts can change. */
export type ShortcutKeys = Pick<Preferences, 'undoKey' | 'redoKey' | 'assetKey'>;
/** One heading of the sheet: what you can do under it, and how. */
export interface GestureGroup {
  title: string;
  gestures: (readonly [what: string, how: string])[];
}
const view: GestureGroup = {
  title: 'View',
  gestures: [
    ['Move the view', 'Drag'],
    ['Zoom', 'Scroll'],
    ['Zoom in, zoom out', '+, −'],
    ['Fit house or view', 'F'],
    ['Plan', 'P'],
    ['3D view', '3'],
  ],
};
const elements: GestureGroup = {
  title: 'Elements',
  gestures: [
    ['Select', 'Click'],
    ['Go through elements', 'Arrow keys'],
    ['First, last element', 'Home, End'],
    ['Select the marked one', 'Enter'],
    ['Move in steps of 0.10 m', '⌘-drag'],
    ['Move freely', '⌥⌘-drag'],
    ['Move by 0.10 m', '⌘ + arrow keys'],
    ['Move by 1 m', '⇧⌘ + arrow keys'],
    ['Rotate 90°', 'R'],
    ['Delete', 'Delete'],
    ['Element menu', 'Right-click, Shift+F10'],
    ['Cancel or select nothing', 'Escape'],
  ],
};
const figures: GestureGroup = {
  title: 'Figures',
  gestures: [
    ['Change a size', 'Click it, type'],
    ['Use the new size', 'Enter'],
    ['Put the old one back', 'Escape'],
    ['Units you can type', 'm, cm, mm'],
  ],
};
const floors: GestureGroup = {
  title: 'Floors',
  gestures: [
    ['Floor below', '⌘['],
    ['Floor above', '⌘]'],
  ],
};
const three: GestureGroup = {
  title: '3D view',
  gestures: [
    ['Orbit', 'Drag'],
    ['Pan', 'Right-drag'],
    ['Zoom', 'Scroll'],
    ['Turn by keyboard', 'Arrow keys'],
    ['The eight views', '1 to 8'],
    ['Move an element', '⌘-drag'],
  ],
};
const trays: GestureGroup = {
  title: 'Trays',
  gestures: [
    ['Change the width', 'Drag the edge'],
    ['Change it by keyboard', '←, → on the edge'],
    ['Back to 288 px', 'Double-click'],
  ],
};
const command = (key: string): string => `⌘${key.toUpperCase()}`;
/** Keys of the menu that a browser keeps for itself. */
const inMenu = (): GestureGroup['gestures'] =>
  'houseDesktop' in globalThis
    ? [
        ['New project', '⌘N'],
        ['Settings', '⌘,'],
      ]
    : [];
/**
 * Everything the workspace answers to, in the order of the sheet behind the ? button.
 * This is the one list: whoever adds or takes away a gesture or a key changes it here.
 */
export function gestureGroups(keys: ShortcutKeys): GestureGroup[] {
  const add: GestureGroup = {
    title: 'Add',
    gestures: [
      ['Set down', 'Click'],
      ['Draw the size of a room', 'Drag'],
      ['Set down freely', '⌥-click'],
      ['Move the piece in hand', 'Arrow keys'],
      ['Move it by 1 m', '⇧ + arrow keys'],
      ['Rotate it by 90°', 'R'],
      ['Set it down', 'Enter'],
      ['Put it away', 'Escape'],
      ['Show or hide library', command(keys.assetKey)],
    ],
  };
  const project: GestureGroup = {
    title: 'Project',
    gestures: [
      ['Find', '/'],
      ['Undo', command(keys.undoKey)],
      ['Redo', command(keys.redoKey)],
      ['Save', '⌘S'],
      ['Save as', '⇧⌘S'],
      ['Open project', '⌘O'],
      ...inMenu(),
      ['Show this list', '?'],
    ],
  };
  return [view, elements, add, figures, floors, three, trays, project];
}
