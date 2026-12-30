import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import { defaultRenderSettings, renderSettingsSchema } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
interface OverlayPanel {
  open: boolean;
  close: () => void;
  toggle: () => void;
}
/** A panel over the drawing. Escape closes it, and the focus returns to its button. */
export function useOverlayPanel(): [OverlayPanel, RefObject<HTMLButtonElement | null>] {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = (): void => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('keydown', key);
    return (): void => {
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  const toggle = (): void => {
    if (open) close();
    else setOpen(true);
  };
  return [{ open, close, toggle }, trigger];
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
