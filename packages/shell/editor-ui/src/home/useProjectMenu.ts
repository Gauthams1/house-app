import { useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
export interface ProjectMenuState {
  menu: { open: boolean; change: (open: boolean) => void };
  /** For the project's place on the table. */
  onContextMenu: (event: MouseEvent) => void;
  /** For the button that opens the project. */
  onKeyDown: (event: KeyboardEvent) => void;
}
/** A project's ⋯ menu, which also opens with a right click and with Shift+F10. */
export function useProjectMenu(): ProjectMenuState {
  const [open, change] = useState(false);
  return {
    menu: { open, change },
    onContextMenu: (event): void => {
      event.preventDefault();
      change(true);
    },
    onKeyDown: (event): void => {
      if (!event.shiftKey || event.key !== 'F10') return;
      event.preventDefault();
      change(true);
    },
  };
}
