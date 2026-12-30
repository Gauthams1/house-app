import { createContext, useContext } from 'react';
import type { ReactNode, ReactPortal } from 'react';
import { createPortal } from 'react-dom';
/** The element in the app bar that belongs to the page on screen. */
export const BarSlotContext = createContext<HTMLElement | null>(null);
/** Puts a page's own controls into the app bar, after the page names. */
export function BarSlot({ children }: { children: ReactNode }): ReactPortal | null {
  const slot = useContext(BarSlotContext);
  return slot && createPortal(children, slot);
}
