import { preferencesChanged, preferencesSchema } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { useEditorDispatch, usePreferences } from '@house/editor-react';
import { preferenceField } from '../registry/preference-fields';
import type { PreferenceField, PreferenceKey } from '../registry/preference-fields';
import { saySaved } from '../services/notice';
import { useSettingsServices } from '../services/SettingsServices';
export type PreferenceValue = string | number | boolean;
/** Says what the field takes, after it refused a value. */
export function expected({ key, limits }: PreferenceField): string {
  if (key === 'updateFeed') return 'Enter an address that starts with https://.';
  if (!limits) return 'Enter a name.';
  const number = limits.step === 1 ? 'whole number' : 'number';
  return `Enter a ${number} from ${String(limits.min)} to ${String(limits.max)}.`;
}
/** Saves one preference at once. Returns what the field takes when it refuses the value. */
export function usePreferenceChange(): (
  key: PreferenceKey,
  value: PreferenceValue,
) => string {
  const { storageError } = useSettingsServices();
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  return (key, value): string => {
    const next = preferencesSchema.safeParse({ ...preferences, [key]: value });
    if (!next.success) return expected(preferenceField(key));
    dispatch(preferencesChanged(next.data));
    saySaved(storageError());
    return '';
  };
}
/** Saves a changed team, list of notes, or name and role together. */
export function useListChange(): (change: Partial<Preferences>) => void {
  const { storageError } = useSettingsServices();
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  return (change): void => {
    dispatch(preferencesChanged({ ...preferences, ...change }));
    saySaved(storageError());
  };
}
