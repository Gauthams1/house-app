import { ConfirmAction, Button } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useSettingsServices } from '../../services/SettingsServices';
import { resetWorkspacePreferences, preferencesChanged } from '@house/editor-state';
import { useEditorDispatch } from '@house/editor-react';
export function PrivacyPanel(): ReactElement {
  const [message, setMessage] = useState('');
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  const services = useSettingsServices();
  return (
    <div className="settings-control">
      <p>
        Local checkpoints: {services.checkpoints().length}. No telemetry or cloud sync is
        running.
      </p>
      <ConfirmAction
        label="Clear local recovery copies"
        message="Remove saved recovery copies? The working model is kept. Save a portable file first."
        accept={(): void => {
          services.clearRecovery();
          setMessage(
            'Recovery copies cleared; current model retained. The next edit can autosave again.',
          );
        }}
      />
      <ConfirmAction
        label="Reset workspace preferences"
        message="Reset your preferences to defaults? The working model and local office roster are kept."
        accept={(): void => {
          dispatch(preferencesChanged(resetWorkspacePreferences(preferences)));
          setMessage('Workspace preferences reset. Current model retained.');
        }}
      />
      {window.houseDesktop && (
        <Button
          type="button"
          onClick={(): void => {
            void window.houseDesktop
              ?.stopConnection()
              .then((): void => {
                setMessage('MCP access revoked');
              })
              .catch((): void => {
                setMessage('Could not revoke MCP access');
              });
          }}
        >
          Revoke local MCP access
        </Button>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
