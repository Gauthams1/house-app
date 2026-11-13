import { Button, ChoiceGroup } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useConnection } from '@house/settings';
const providers = ['Claude', 'OpenAI', 'OpenCode'];
export function CommandsPanel({
  openSettings,
}: {
  openSettings: () => void;
}): ReactElement {
  const [provider, setProvider] = useState('Claude');
  const { status, refresh, busy, message } = useConnection();
  return (
    <section aria-label="Assistant command channels">
      <ChoiceGroup
        label="Command provider"
        value={provider}
        change={setProvider}
        options={providers.map((name) => ({ id: name, label: name }))}
      />
      <p>{provider} command sessions are not connected in this build.</p>
      <p>
        {status.running
          ? 'Home MCP service running at ' + status.endpoint
          : 'Home MCP service is not running.'}
      </p>
      <Button
        type="button"
        disabled={busy}
        onClick={(): void => {
          void refresh();
        }}
      >
        Refresh Home MCP status
      </Button>
      <p role="status">{message}</p>
      <Button type="button" onClick={openSettings}>
        Open Settings for connections
      </Button>
    </section>
  );
}
