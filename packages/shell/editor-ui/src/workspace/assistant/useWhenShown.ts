import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
/** Runs each time the element comes into view, such as when its tab opens. */
export function useWhenShown(
  target: RefObject<HTMLElement | null>,
  action: () => void,
): void {
  const shown = useEffectEvent(action);
  useEffect(() => {
    if (!target.current) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) shown();
    });
    observer.observe(target.current);
    return (): void => {
      observer.disconnect();
    };
  }, [target]);
}
