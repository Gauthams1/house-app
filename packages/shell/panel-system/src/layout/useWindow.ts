import { useSyncExternalStore } from 'react';
function subscribe(listener: () => void): () => void {
  window.addEventListener('resize', listener);
  return (): void => {
    window.removeEventListener('resize', listener);
  };
}
/** Something about the window, read again when its size changes. */
export function useWindow<T extends string | number | boolean>(
  read: (width: number, height: number) => T,
): T {
  return useSyncExternalStore(subscribe, () =>
    read(window.innerWidth, window.innerHeight),
  );
}
