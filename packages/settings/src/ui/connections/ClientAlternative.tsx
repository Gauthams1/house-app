import { Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import { codexEnvironmentSetup } from '@house/desktop-bridge';
import type { McpClient } from '@house/desktop-bridge';
import { CopyBlock } from './CopyBlock';
export function ClientAlternative({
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
  if (client !== 'Codex')
    return (
      <p>
        After stopping and enabling MCP again, replace the token in this setup and restart
        the client’s MCP session.
      </p>
    );
  return (
    <Disclosure summary={<> Codex CLI alternative: environment token </>}>
      <p>
        Use this instead of the static header table. Remove an existing house server with{' '}
        <code>codex mcp remove house</code> first. Launch Codex from this same terminal; a
        separately launched desktop app may not inherit the variable.
      </p>
      <CopyBlock
        label="Terminal · alternative authentication"
        text={codexEnvironmentSetup(endpoint, shown)}
        copyText={codexEnvironmentSetup(endpoint, token)}
        copyLabel={running ? 'Copy active configuration' : 'Copy setup template'}
        credential={running}
      />
    </Disclosure>
  );
}
