import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
export function useContainerWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(1440);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    if (ref.current) observer.observe(ref.current);
    return (): void => {
      observer.disconnect();
    };
  }, [ref]);
  return width;
}
