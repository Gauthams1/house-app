import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import { usePanelController } from '@house/panel-system';
import { defaultRenderSettings, renderSettingsSchema } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
interface TrayGuest {
  open: boolean;
  /** Where it is drawn, once the tray has made room. */
  place: HTMLElement | null;
  close: () => void;
  toggle: () => void;
}
/**
 * Something that a button under the drawing puts into the right tray for a while, in place
 * of its panels. Escape takes it away, and the focus returns to the button.
 */
export function useTrayGuest(
  name: string,
): [TrayGuest, RefObject<HTMLButtonElement | null>] {
  const { guest, setGuest, bodies } = usePanelController();
  const open = guest === name;
  const trigger = useRef<HTMLButtonElement>(null);
  const close = (): void => {
    setGuest('');
    trigger.current?.focus();
  };
  const escape = useEffectEvent((event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    close();
  });
  useEffect(() => {
    if (!open) return;
    const stop = new AbortController();
    document.addEventListener('keydown', escape, { signal: stop.signal });
    return (): void => {
      stop.abort();
    };
  }, [open]);
  useEffect(
    () => (): void => {
      // It belongs to this drawing and goes with it.
      setGuest('');
    },
    [setGuest],
  );
  const toggle = (): void => {
    if (open) close();
    else setGuest(name);
  };
  return [{ open, place: open ? bodies.guest : null, close, toggle }, trigger];
}
/**
 * Tells the picture that it has another place, where its size alone can't tell: beside a
 * guest, and in a narrow window where one tray gives way to the other.
 */
export function usePictureMoved(moved: () => void): void {
  const { guest, layout, narrow } = usePanelController();
  const tray = narrow ? layout.open : null;
  const before = useRef({ guest, tray });
  const tell = useEffectEvent((): void => {
    const was = before.current;
    before.current = { guest, tray };
    const swapped = tray !== null && was.tray !== null && tray !== was.tray;
    if (guest !== was.guest || swapped) moved();
  });
  useEffect((): void => {
    tell();
  }, [guest, tray]);
}
interface Settings {
  value: RenderSettings;
  /** Shows a value in the picture without keeping it. */
  show: (patch: Partial<RenderSettings>) => void;
  keep: (patch: Partial<RenderSettings>) => void;
  reset: () => void;
}
/** Settings of this device. A slider keeps its value when it rests, not on its way. */
export function useRenderSettings(live: (value: RenderSettings) => void): Settings {
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  const [draft, setDraft] = useState<RenderSettings>();
  const value = draft ?? preferences.render;
  const keep = (patch: Partial<RenderSettings>): void => {
    const result = renderSettingsSchema.safeParse({ ...value, ...patch });
    if (result.success)
      dispatch(preferencesChanged({ ...preferences, render: result.data }));
    setDraft(undefined);
  };
  return {
    value,
    keep,
    show: (patch): void => {
      const next = { ...value, ...patch };
      setDraft(next);
      live(next);
    },
    reset: (): void => {
      keep(defaultRenderSettings);
    },
  };
}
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
