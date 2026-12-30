import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { ViewSize } from './plan-camera';
/** Live content size of an element; `initial` applies until it is first measured. */
export function useElementSize(
  target: RefObject<HTMLElement | null>,
  initial: ViewSize,
): ViewSize {
  const [size, setSize] = useState(initial);
  useLayoutEffect((): (() => void) | undefined => {
    const element = target.current;
    if (!element) return undefined;
    const measure = (): void => {
      const { clientWidth: width, clientHeight: height } = element;
      if (width && height)
        setSize((s): ViewSize =>
          s.width === width && s.height === height ? s : { width, height },
        );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return (): void => {
      observer.disconnect();
    };
  }, [target]);
  return size;
}
