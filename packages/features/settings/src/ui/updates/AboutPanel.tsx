import { Button } from '@house/ui';
import { UpdatePanel } from './UpdatePanel';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { useSettingsServices } from '../../services/SettingsServices';
export function AboutPanel(): ReactElement {
  const store = useStore<RootState>();
  const services = useSettingsServices();
  const [message, setMessage] = useState('');
  return (
    <div className="settings-control">
      <p>Home · 0.0.0 development build</p>
      <p>Icons: Google Material Icons Outlined · Apache License 2.0</p>
      <p>Type: Archivo and National Park · SIL Open Font License 1.1</p>
      <Button
        type="button"
        onClick={(): void => {
          const s = store.getState();
          services.download(
            'house-diagnostics.json',
            JSON.stringify(
              {
                version: '0.0.0',
                elements: s.workspace.elements.length,
                history: s.workspace.past.length,
                role: s.preferences.role,
                platform: window.houseDesktop?.platform ?? 'browser',
              },
              null,
              2,
            ),
            'application/json',
          );
          setMessage(
            'Diagnostics downloaded without project names, geometry, or credentials',
          );
        }}
      >
        Export diagnostics
      </Button>
      <UpdatePanel />
      <p role="status">{message}</p>
    </div>
  );
}
