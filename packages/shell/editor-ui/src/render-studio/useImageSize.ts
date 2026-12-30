import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
/** Size of the picture in pixels, as it is drawn now. */
export function useImageSize(host: RefObject<HTMLElement | null>): string {
  const [size, setSize] = useState('');
  useEffect(() => {
    const read = (): void => {
      const canvas = host.current?.querySelector('canvas');
      if (canvas) setSize(`${String(canvas.width)} × ${String(canvas.height)} px`);
    };
    const observer = new MutationObserver(read);
    if (host.current)
      observer.observe(host.current, {
        subtree: true,
        childList: true,
        attributeFilter: ['width', 'height'],
      });
    read();
    return (): void => {
      observer.disconnect();
    };
  }, [host]);
  return size;
}
