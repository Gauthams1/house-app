import { useState } from 'react';
import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import { defaultRenderSettings, renderSettingsSchema } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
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
