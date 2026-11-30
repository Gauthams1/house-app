import { Button, ChoiceGroup, StatusMessage } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { mcpClients } from '@house/desktop-bridge';
import type { McpClient } from '@house/desktop-bridge';
import { useConnection } from '@house/settings';
export function CommandsPanel({
  openSettings,
}: {
  openSettings: () => void;
}): ReactElement {
  const [client, setClient] = useState<McpClient>('Claude Code');
  const { status, refresh, busy, message } = useConnection();
  return (
    <section aria-label="Assistant command channels">
      <ChoiceGroup
        label="Assistant client"
        value={client}
        change={setClient}
        options={mcpClients.map((name) => ({ id: name, label: name }))}
      />
      <p>
        {client} connects to Home from outside the app, through the local MCP server. Home
        does not run {client} itself.
      </p>
      <p role="status">
        {status.running
          ? `Home MCP server is running at ${status.endpoint}. Set up ${client} in Settings → Connections.`
          : `Home MCP server is stopped. Start it in Settings → Connections, then set up ${client}.`}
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
      {message && <StatusMessage error>{message}</StatusMessage>}
      <Button type="button" onClick={openSettings}>
        Open Settings for connections
      </Button>
    </section>
  );
}
