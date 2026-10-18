import { Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useConnection } from '../../settings/connections/useConnection';
export function CommandsPanel({
  openSettings,
}: {
  openSettings: () => void;
}): ReactElement {
  const [provider, setProvider] = useState('Claude');
  const { status, refresh, busy, message } = useConnection();
  return (
    <section aria-label="Assistant command channels">
      <div role="group" aria-label="Command provider">
        {['Claude', 'OpenAI', 'OpenCode'].map((name) => (
          <Button
            type="button"
            key={name}
            aria-pressed={provider === name}
            onClick={(): void => {
              setProvider(name);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <p>{provider} command sessions are not connected in this build.</p>
      <p>
        {status.running
          ? 'House MCP service running at ' + status.endpoint
          : 'House MCP service is not running.'}
      </p>
      <Button
        type="button"
        disabled={busy}
        onClick={(): void => {
          void refresh();
        }}
      >
        Refresh House MCP status
      </Button>
      <p role="status">{message}</p>
      <Button type="button" onClick={openSettings}>
        Open Settings for connections
      </Button>
    </section>
  );
}
