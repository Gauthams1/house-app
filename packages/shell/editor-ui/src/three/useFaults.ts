import { useMemo, useRef, useState } from 'react';
import type { Fault } from './ThreeMessage';
/** As many lost contexts within a minute mean that there is no memory for this view. */
const LOSSES = 3;
const MINUTE = 60_000;
interface Faults {
  fault: Fault | undefined;
  /** Counts the starts. Another number means another start. */
  attempt: number;
  retry: () => void;
  /** The graphics card took the picture away. */
  lost: () => void;
  /** The picture couldn't start. */
  fail: () => void;
}
/** Starts the picture again after a loss, and says why when that doesn't help. */
export function useFaults(): Faults {
  const [attempt, setAttempt] = useState(0);
  const [fault, setFault] = useState<Fault>();
  const losses = useRef<number[]>([]);
  const actions = useMemo(() => {
    const retry = (): void => {
      setFault(undefined);
      setAttempt((count) => count + 1);
    };
    return {
      retry,
      lost: (): void => {
        const now = Date.now();
        const recent = [...losses.current.filter((at) => now - at < MINUTE), now];
        const again = recent.length < LOSSES;
        losses.current = again ? recent : [];
        if (again) retry();
        else setFault('memory');
      },
      fail: (): void => {
        setFault(webglAvailable() ? 'other' : 'webgl');
      },
    };
  }, []);
  return { attempt, fault, ...actions };
}
function webglAvailable(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}
