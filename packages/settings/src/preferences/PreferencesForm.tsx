import { useSettingsServices } from '../services/SettingsServices';
import { StatusMessage } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { preferencesChanged, preferencesSchema } from '@house/editor-state';
import type { Preferences } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { useEditorDispatch } from '@house/editor-react';
import { preferenceFields } from '../registry/preference-fields';
import type { PreferenceField } from '../registry/preference-fields';
import { PreferenceInput } from './PreferenceInput';
export function PreferencesForm({
  section,
  keys,
}: {
  section: string;
  keys?: PreferenceField['key'][];
}): ReactElement | null {
  const services = useSettingsServices();
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  const [message, setMessage] = useState('');
  function change(key: keyof Preferences, value: string | number | boolean): void {
    const result = preferencesSchema.safeParse({ ...preferences, [key]: value });
    if (!result.success) {
      setMessage(result.error.issues[0]?.message ?? 'Invalid preference');
      return;
    }
    dispatch(preferencesChanged(result.data));
    setMessage(services.storageError() || 'Saved on this device');
  }
  const fields = preferenceFields[section]?.filter(
    (field): boolean => !keys || keys.includes(field.key),
  );
  if (!fields) return null;
  return (
    <div className="settings-control">
      {fields.map((field): ReactElement => (
        <PreferenceInput
          key={field.key}
          field={field}
          value={preferences[field.key]}
          change={(value): void => {
            change(field.key, value);
          }}
        />
      ))}
      <StatusMessage>{message}</StatusMessage>
    </div>
  );
}
