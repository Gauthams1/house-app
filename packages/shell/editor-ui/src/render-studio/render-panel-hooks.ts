import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import { usePanelController } from '@house/panel-system';
import type { PanelSide } from '@house/panel-system';
import { defaultRenderSettings, renderSettingsSchema } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
interface OverlayPanel {
  open: boolean;
  close: () => void;
  toggle: () => void;
}
/** A panel over the drawing. Escape closes it, and the focus returns to its button. */
export function useOverlayPanel(): [OverlayPanel, RefObject<HTMLButtonElement | null>] {
  const [open, setOpen] = useTrayPlace();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = (): void => {
    setOpen(false);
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
  const toggle = (): void => {
    if (open) close();
    else setOpen(true);
  };
  return [{ open, close, toggle }, trigger];
}
/**
 * Whether the panel is open. A narrow window has room for one thing beside the drawing: the
 * panel takes the place of the open tray and gives it back, and a tray that opens closes it.
 */
function useTrayPlace(): [boolean, (open: boolean) => void] {
  const { layout, narrow, focused, dispatch } = usePanelController();
  const [open, setOpen] = useState(false);
  const [taken, setTaken] = useState<PanelSide | null>(null);
  const tray = narrow && !focused ? layout.open : null;
  if (open && tray) setOpen(false);
  const turn = (next: boolean): void => {
    if (next && tray) dispatch({ type: 'hide', side: tray });
    if (!next && taken && narrow && !focused) dispatch({ type: 'show', side: taken });
    setTaken(next ? tray : null);
    setOpen(next);
  };
  const leave = useEffectEvent((): void => {
    if (open) turn(false);
  });
  useEffect(() => leave, []);
  return [open, turn];
}
/** Tells the picture that the panel came or went: in a narrow window it has another place. */
export function usePictureMoved(open: boolean, moved: () => void): void {
  const { narrow } = usePanelController();
  const tell = useEffectEvent((): void => {
    if (narrow) moved();
  });
  useEffect((): void => {
    tell();
  }, [open]);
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
