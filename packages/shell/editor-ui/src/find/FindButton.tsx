import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useShortcuts } from '@house/editor-react';
import { focusCanvas, usePanelController } from '@house/panel-system';
import { Icon, Popover, PopoverContent, PopoverTrigger } from '@house/ui';
import { FindSheet } from './FindSheet';
import './find.css';
/** Finds an element on any floor, or an item of the library, by name or ID. */
export function FindButton(): ReactElement {
  const [open, setOpen] = useState(false);
  const from = useFocusReturn();
  const { focused, toggleFocus } = usePanelController();
  useShortcuts(true, {
    '/': () => {
      // In full canvas the bar is away, and with it the place where this opens.
      if (focused) toggleFocus();
      from.remember();
      setOpen(true);
    },
  });
  return (
    <Popover
      open={open}
      onOpenChange={(next, { reason }): void => {
        if (next) from.remember();
        else if (reason === 'escape-key') from.goBack();
        setOpen(next);
      }}
    >
      <PopoverTrigger className="find-button" aria-label="Find" title="Find (/)">
        <Icon name="find" />
        <span>Find</span>
        <kbd aria-hidden="true">/</kbd>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="find-sheet"
        aria-label="Find"
        finalFocus={false}
      >
        <FindSheet
          done={(): void => {
            setOpen(false);
            // Whoever chose something goes on in the drawing.
            focusCanvas();
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
interface FocusReturn {
  remember: () => void;
  goBack: () => void;
}
/** Escape puts the focus where it was, also into the drawing. A click elsewhere keeps it. */
function useFocusReturn(): FocusReturn {
  const before = useRef<Element | null>(null);
  return {
    remember: (): void => {
      before.current = document.activeElement;
    },
    goBack: (): void => {
      requestAnimationFrame(() => {
        const element = before.current;
        if (element instanceof HTMLElement || element instanceof SVGElement)
          element.focus({ preventScroll: true });
      });
    },
  };
}
