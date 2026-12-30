import { useEffect, useEffectEvent } from 'react';
import { changeAppSession, isFreeKey, pieceInHand, putAway } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
const ON_TOP =
  '[role=dialog][data-open],[role=alertdialog][data-open],[role=menu][data-open]';
/**
 * Escape belongs first to what lies on top and to a drag, then to the piece in hand. When
 * there is none, it leaves full canvas, and then it lets go of the selected element.
 * Whoever uses the key says so with `preventDefault`.
 */
export function useEscape(active: boolean): void {
  const { focused, toggleFocus } = usePanelController();
  const leave = useEffectEvent((held: boolean): void => {
    if (held) putAway();
    else if (focused) toggleFocus();
    else changeAppSession({ selected: '' });
  });
  useEffect(() => {
    if (!active) return;
    const stop = new AbortController();
    listenForEscape(stop.signal, (held) => {
      leave(held);
    });
    return (): void => {
      stop.abort();
    };
  }, [active]);
}
function listenForEscape(signal: AbortSignal, leave: (held: boolean) => void): void {
  const before = watchForOthers(signal);
  const act = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || before.taken || !isFreeKey(event)) return;
    // The last of all: whoever starts to listen later still comes before this.
    setTimeout(() => {
      if (!event.defaultPrevented) leave(before.held);
    });
  };
  window.addEventListener('keydown', act, { signal });
}
interface Before {
  /** The pointer is down, or something lies on top. */
  taken: boolean;
  /** A piece was in hand. */
  held: boolean;
}
/** Looks before anyone acts on the key: afterwards the menu or the piece is gone. */
function watchForOthers(signal: AbortSignal): Readonly<Before> {
  const before: Before = { taken: false, held: false };
  let pressed = false;
  const press = ({ type }: PointerEvent): void => {
    pressed = type === 'pointerdown';
  };
  const look = (): void => {
    before.taken = pressed || document.querySelector(ON_TOP) !== null;
    before.held = pieceInHand() !== null;
  };
  const first = { capture: true, signal };
  window.addEventListener('pointerdown', press, first);
  window.addEventListener('pointerup', press, first);
  window.addEventListener('pointercancel', press, first);
  window.addEventListener('keydown', look, first);
  return before;
}
