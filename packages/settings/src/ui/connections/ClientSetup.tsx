import { Button } from '@house/ui';
import { ClientAlternative } from './ClientAlternative';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { clientSetup, clientVerification, mcpClients } from '@house/desktop-bridge';
import type { McpClient, ConnectionStatus } from '@house/desktop-bridge';
import { CopyBlock } from './CopyBlock';
import { ClientInstructions } from './ClientInstructions';
export function ClientSetup({
  status,
  port,
}: {
  status: ConnectionStatus;
  port: number;
}): ReactElement {
  const [client, setClient] = useState<McpClient>('Claude Code');
  const [reveal, setReveal] = useState(false);
  const endpoint = connectionEndpoint(status, port);
  const token = status.running ? status.token : 'REPLACE_WITH_HOUSE_TOKEN';
  const shown =
    status.running && !reveal
      ? '<HOUSE_TOKEN — hidden; Copy inserts the active token>'
      : token;
  const credentials = { client, endpoint, token, shown, running: status.running };
  return (
    <>
      <ClientTabs
        client={client}
        select={(name): void => {
          setClient(name);
          setReveal(false);
        }}
      />
      <ClientInstructions client={client} />
      <CredentialReveal
        running={status.running}
        reveal={reveal}
        toggle={(): void => {
          setReveal(!reveal);
        }}
      />
      <ClientConfig {...credentials} />
      <CredentialNote running={status.running} />
      <ClientAlternative {...credentials} />
      <VerifyInstructions client={client} />
    </>
  );
}
function ClientTabs({
  client,
  select,
}: {
  client: McpClient;
  select: (name: McpClient) => void;
}): ReactElement {
  return (
    <div className="connection-tabs" aria-label="MCP client">
      {mcpClients.map((name): ReactElement => (
        <Button
          type="button"
          key={name}
          aria-pressed={client === name}
          onClick={(): void => {
            select(name);
          }}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}

function CredentialNote({ running }: { running: boolean }): ReactElement {
  return (
    <small>
      {running
        ? 'Copy includes your private House token.'
        : 'This is a setup template. Replace REPLACE_WITH_HOUSE_TOKEN with the native token after enabling MCP.'}{' '}
      Keep it out of shared logs; it can remain in clipboard, config files or shell
      history. No provider API key is needed by House.
    </small>
  );
}

function ClientConfig({
  client,
  endpoint,
  token,
  shown,
  running,
}: {
  client: McpClient;
  endpoint: string;
  token: string;
  shown: string;
  running: boolean;
}): ReactElement {
  return (
    <CopyBlock
      label={
        client === 'Claude Code'
          ? 'Terminal · run manually'
          : client === 'Codex'
            ? '~/.codex/config.toml'
            : 'opencode.json'
      }
      text={clientSetup(client, endpoint, shown)}
      copyText={clientSetup(client, endpoint, token)}
      copyLabel={running ? 'Copy active configuration' : 'Copy setup template'}
      credential={running}
    />
  );
}

function VerifyInstructions({ client }: { client: McpClient }): ReactElement {
  return (
    <>
      <CopyBlock label="Verify in your local client" text={clientVerification(client)} />
      <p>
        After configuration, ask the client to list House tools and call{' '}
        <code>house_get_project</code>. Confirm the project and revision returned. A saved
        config alone does not prove that calls work.
      </p>
    </>
  );
}

function connectionEndpoint(status: ConnectionStatus, port: number): string {
  return status.running ? status.endpoint : `http://127.0.0.1:${String(port)}/mcp`;
}

function CredentialReveal({
  running,
  reveal,
  toggle,
}: {
  running: boolean;
  reveal: boolean;
  toggle: () => void;
}): ReactElement {
  if (!running)
    return (
      <p>
        Server stopped. Copy a setup template now; replace its token after enabling native
        MCP.
      </p>
    );
  return (
    <Button type="button" aria-pressed={reveal} onClick={toggle}>
      {reveal ? 'Hide token' : 'Reveal token'}
    </Button>
  );
}
