import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
/** Every name, or icons with the name of the chosen tab, or icons only. */
export type TabFit = 'names' | 'icons' | 'bare';
const fits = ['names', 'icons', 'bare'] as const;
/** The first way to write the tabs that needs no more room than there is. */
function firstFit(list: HTMLElement): TabFit {
  const hasRoom = (fit: TabFit): boolean => {
    list.dataset['fit'] = fit;
    return list.scrollWidth <= list.clientWidth;
  };
  return fits.find(hasRoom) ?? 'bare';
}
/** Measures again when the row gets wider or narrower, and when `content` changes. */
export function useTabFit(list: RefObject<HTMLElement | null>, content: string): TabFit {
  const [fit, setFit] = useState<TabFit>('names');
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setFit(firstFit(element));
    });
    observer.observe(element);
    return (): void => {
      observer.disconnect();
    };
  }, [list, content]);
  return fit;
}
