import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
interface OverlayPanel {
  open: boolean;
  close: () => void;
  toggle: () => void;
}
/** A panel over the drawing. Escape closes it, and the focus returns to its button. */
export function useOverlayPanel(): [OverlayPanel, RefObject<HTMLButtonElement | null>] {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = (): void => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('keydown', key);
    return (): void => {
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  const toggle = (): void => {
    if (open) close();
    else setOpen(true);
  };
  return [{ open, close, toggle }, trigger];
}
