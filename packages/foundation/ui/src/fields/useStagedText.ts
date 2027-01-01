import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { RefObject } from 'react';
interface Draft {
  /** The committed text when typing began. */
  base: string;
  text: string;
  problem: string;
}
export interface StagedText {
  text: string;
  problem: string;
  /** Something was typed that has not been used. */
  open: boolean;
  change: (text: string) => void;
  /**
   * Uses the text now. False when it was refused and stays in the field. A refused text
   * is not tried again on its own; `again` does that, since the reason may be gone.
   */
  settle: (again?: boolean) => boolean;
  restore: () => void;
}
interface Source {
  /** The committed value as text. */
  shown: string;
  /** Uses what was typed. Returns why it could not, or an empty string. */
  commit: (text: string) => string;
}
/**
 * Text that is used when you leave the field or press Enter. What cannot be used stays,
 * with the reason. A press elsewhere commits first, so whatever is pressed sees the new
 * value; a reason then waits for the end of the press, so nothing moves under the pointer.
 */
export function useStagedText(
  { shown, commit }: Source,
  field: RefObject<HTMLElement | null>,
): StagedText {
  const [draft, setDraft] = useState<Draft | null>(null);
  const refused = useRef<string | null>(null);
  const live = draft?.base === shown ? draft : null;
  const settle = (show: (run: () => void) => void): boolean => {
    if (refused.current === live?.text) return false;
    const problem = live && live.text !== shown ? commit(live.text) : '';
    refused.current = problem ? (live?.text ?? null) : null;
    if (!problem) setDraft(null);
    else
      show((): void => {
        setDraft(live && { ...live, problem });
      });
    return !problem;
  };
  usePressElsewhere(draft !== null, field, (): void => {
    settle(afterPress);
  });
  const replace = (next: Draft | null): void => {
    refused.current = null;
    setDraft(next);
  };
  return {
    text: live?.text ?? shown,
    problem: draft && !live ? changedElsewhere(shown) : (live?.problem ?? ''),
    open: draft !== null,
    // Back at what it was, by hand or by Undo, there is nothing left to use.
    change: (text): void => {
      replace(text === shown ? null : { base: shown, text, problem: '' });
    },
    settle: (again = false): boolean => {
      if (again) refused.current = null;
      return settle(atOnce);
    },
    restore: (): void => {
      replace(null);
    },
  };
}
function changedElsewhere(shown: string): string {
  return `Changed to ${shown} while you were typing. Your entry was not used.`;
}
function atOnce(run: () => void): void {
  run();
}
/** Runs once the pointer is up and its click has been handled. */
function afterPress(run: () => void): void {
  const over = new AbortController();
  const done = (): void => {
    over.abort();
    setTimeout(run);
  };
  for (const type of ['pointerup', 'pointercancel'])
    window.addEventListener(type, done, { signal: over.signal });
}
function usePressElsewhere(
  active: boolean,
  field: RefObject<HTMLElement | null>,
  run: () => void,
): void {
  const press = useEffectEvent((event: PointerEvent): void => {
    if (event.target !== field.current) run();
  });
  useEffect(() => {
    if (!active) return;
    const listen = (event: PointerEvent): void => {
      press(event);
    };
    window.addEventListener('pointerdown', listen, true);
    return (): void => {
      window.removeEventListener('pointerdown', listen, true);
    };
  }, [active]);
}
