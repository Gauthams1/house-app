import { usePreferences, useEditorDispatch } from '@house/editor-react';
import { preferencesChanged } from '@house/editor-state';
import { defaultRenderSettings, renderSettingsSchema } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
export function useRenderSettings(): {
  value: RenderSettings;
  change: (patch: Partial<RenderSettings>) => void;
  reset: () => void;
} {
  const preferences = usePreferences(),
    dispatch = useEditorDispatch();
  const change = (patch: Partial<RenderSettings>): void => {
    const result = renderSettingsSchema.safeParse({ ...preferences.render, ...patch });
    if (result.success)
      dispatch(preferencesChanged({ ...preferences, render: result.data }));
  };
  return {
    value: preferences.render,
    change,
    reset: (): void => {
      change(defaultRenderSettings);
    },
  };
}
