import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  clientSetup,
  clientVerification,
  codexEnvironmentSetup,
  mcpClients,
} from '@house/desktop-bridge';
import type { ConnectionStatus, McpClient } from '@house/desktop-bridge';
import { Button, ChoiceGroup, Disclosure } from '@house/ui';
import { Hint } from '../layout/Section';
import { CopyBlock } from './CopyBlock';
import { DocumentationLink } from './DocumentationLink';
import type { Access } from './useAccess';
/** Stands in the command until there is a token. */
const NO_TOKEN = 'REPLACE_WITH_HOUSE_TOKEN';
const HIDDEN = '<token hidden; the copy includes it>';
interface Props {
  access: Access;
  client: McpClient;
  choose: (client: McpClient) => void;
}
/** How to tell each assistant where Home is, with the token it needs. */
export function AssistantStep({ access, client, choose }: Props): ReactElement {
  const { status, port } = access;
  return (
    <>
      <div className="settings-field">
        <span>Assistant</span>
        <ChoiceGroup
          label="Assistant"
          value={client}
          change={choose}
          options={mcpClients.map((name) => ({ id: name, label: name }))}
        />
      </div>
      <Instructions client={client} />
      {!status.running && (
        <Hint>
          Server stopped. Copy the command now and add the token after you start the
          server.
        </Hint>
      )}
      <Setup key={client} status={status} port={port} client={client} />
      <CopyBlock label="Check in your assistant" text={clientVerification(client)} />
      <Hint>
        Ask your assistant to list Home tools, call house_get_project and confirm the
        project returned; saved settings alone don't prove it works.
      </Hint>
    </>
  );
}
interface SetupProps {
  status: ConnectionStatus;
  port: number;
  client: McpClient;
}
/** The address and the token, in the form this assistant takes them. */
function Setup({ status, port, client }: SetupProps): ReactElement {
  const [shown, setShown] = useState(false);
  const { running } = status;
  const token = running ? status.token : NO_TOKEN;
  const endpoint = running ? status.endpoint : `http://127.0.0.1:${String(port)}/mcp`;
  const written = (write: (endpoint: string, token: string) => string): Text => ({
    copy: write(endpoint, token),
    text: write(endpoint, running && !shown ? HIDDEN : token),
  });
  return (
    <>
      <CopyBlock
        label={places[client]}
        {...written((address, secret) => clientSetup(client, address, secret))}
        action={client === 'Claude Code' ? 'Copy command' : 'Copy'}
      >
        {running && (
          <Button
            type="button"
            variant="ghost"
            onClick={(): void => {
              setShown(!shown);
            }}
          >
            {shown ? 'Hide token' : 'Show token'}
          </Button>
        )}
      </CopyBlock>
      <TokenNotes running={running} />
      {client === 'Codex' && <CodexInTerminal {...written(codexEnvironmentSetup)} />}
    </>
  );
}
interface Text {
  text: string;
  copy: string;
}
/** Where the text belongs. */
const places: Record<McpClient, string> = {
  'Claude Code': 'Run in Terminal',
  Codex: '~/.codex/config.toml',
  OpenCode: 'opencode.json',
};
function TokenNotes({ running }: { running: boolean }): ReactElement {
  return (
    <>
      <Hint>
        {running
          ? 'The copy includes your private token. Keep it'
          : `Replace ${NO_TOKEN} with your token and keep it`}{' '}
        out of shared logs; it can remain in the clipboard, config files or shell history.
        Home needs no API key.
      </Hint>
      <Hint>After a restart, update the token and restart your assistant's session.</Hint>
    </>
  );
}
function Instructions({ client }: { client: McpClient }): ReactElement {
  if (client === 'Claude Code')
    return (
      <>
        <Hint>
          Install and sign in to{' '}
          <DocumentationLink id="claude-install">Claude Code</DocumentationLink>, then run
          this command in Terminal. User scope makes Home available in all your local
          projects.
        </Hint>
        <Hint>
          If Home is already set up, first run{' '}
          <code>claude mcp remove house --scope user</code>, then add it again below.
        </Hint>
      </>
    );
  if (client === 'Codex')
    return (
      <Hint>
        Install and sign in to{' '}
        <DocumentationLink id="codex-install">Codex</DocumentationLink>, then add this
        table to <code>~/.codex/config.toml</code>. Keep your other settings and replace a
        house table that is already there. Restart Codex after saving.
      </Hint>
    );
  return (
    <Hint>
      Install and sign in to{' '}
      <DocumentationLink id="opencode-install">OpenCode</DocumentationLink>, then add{' '}
      <code>mcp.house</code> to <code>opencode.json</code> in your project, or to{' '}
      <code>~/.config/opencode/opencode.json</code> for all projects. Keep your other
      settings and restart OpenCode. OAuth stays off because Home uses a token.
    </Hint>
  );
}
function CodexInTerminal(text: Text): ReactElement {
  return (
    <Disclosure summary="Codex in Terminal: keep the token in a variable">
      <div className="connection-more">
        <Hint>
          Use this instead of the table above. If Home is already set up, first run{' '}
          <code>codex mcp remove house</code>. Start Codex from the same Terminal window:
          an app that you open another way may not get the variable.
        </Hint>
        <CopyBlock label="Run in Terminal" {...text} action="Copy command" />
      </div>
    </Disclosure>
  );
}
