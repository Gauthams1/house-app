import { useEffect, useState } from 'react';
/** A value that goes back to where it started after a while without news. */
export function usePassing<T>(rest: T, time: number): [T, (value: T) => void] {
  const [initial] = useState(rest);
  const [value, setValue] = useState(rest);
  useEffect(() => {
    if (value === initial) return;
    const timer = setTimeout((): void => {
      setValue(initial);
    }, time);
    return (): void => {
      clearTimeout(timer);
    };
  }, [value, initial, time]);
  return [value, setValue];
}
