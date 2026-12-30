import { createContext, useContext } from 'react';
/** One heading of the sheet, with what you can do under it and how. */
export interface GestureGroup {
  title: string;
  gestures: (readonly [what: string, how: string])[];
}
export interface Shell {
  /** Opens the sheet with every gesture and shortcut. */
  showGestures: () => void;
}
export const ShellContext = createContext<Shell | null>(null);
export function useShell(): Shell {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error('Needs a WorkspaceShell around it');
  return shell;
}
