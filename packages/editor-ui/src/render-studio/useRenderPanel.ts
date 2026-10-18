import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
export function useRenderPanel(): {
  open: boolean;
  trigger: RefObject<HTMLButtonElement | null>;
  close: () => void;
  toggle: () => void;
} {
  const [open, setOpen] = useState(false),
    trigger = useRef<HTMLButtonElement>(null);
  const close = (): void => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', key);
    return (): void => {
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return {
    open,
    trigger,
    close,
    toggle: (): void => {
      setOpen(!open);
    },
  };
}
