import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react';
import { appSession, subscribeAppSession, useWorkspace } from '@house/editor-react';
/** A new project without any rooms opens with the first one in hand, once. */
export function useFirstRoom(addRoom: () => void): void {
  const { elements, past, future, revision, readOnly } = useWorkspace();
  const { page, view } = useSyncExternalStore(subscribeAppSession, appSession);
  const offered = useRef(-1);
  const untouched = elements.length + past.length + future.length === 0;
  const waiting = untouched && !readOnly && page === 'design' && view === 'plan';
  const offer = useEffectEvent((): void => {
    if (offered.current === revision) return;
    offered.current = revision;
    addRoom();
  });
  useEffect((): (() => void) | undefined => {
    if (!waiting) return undefined;
    // The drawing empties the hand when another project opens, so this comes after it.
    const timer = window.setTimeout(offer);
    return (): void => {
      window.clearTimeout(timer);
    };
  }, [waiting, revision]);
}
