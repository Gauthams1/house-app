import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
export function useRenderStatus(root: RefObject<HTMLDivElement | null>): string {
  const [status, setStatus] = useState('Preparing 3D…');
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const update = (): void => {
      const canvas = element.querySelector('canvas');
      if (!canvas) return;
      const environment = canvas.dataset['environment'];
      const lighting =
        environment === 'preserved-hdr'
          ? 'HDR lighting'
          : environment === 'studio-fallback'
            ? 'Studio fallback'
            : 'Loading environment';
      setStatus(`${lighting} · ${String(canvas.width)} × ${String(canvas.height)} px`);
    };
    const observer = new MutationObserver(update);
    observer.observe(element, {
      subtree: true,
      attributes: true,
      childList: true,
      attributeFilter: ['width', 'height', 'data-environment'],
    });
    update();
    return (): void => {
      observer.disconnect();
    };
  }, [root]);
  return status;
}
