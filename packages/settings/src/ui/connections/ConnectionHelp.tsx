import { Disclosure } from '@house/ui';
import { DocumentationLink } from './DocumentationLink';
import type { ReactElement } from 'react';
export function ConnectionHelp(): ReactElement {
  return (
    <Disclosure summary={<> Troubleshooting and client limitations </>}>
      <ul>
        <li>
          <strong>403:</strong> Token changed or access stopped. Enable the server, copy
          its current configuration and replace the old credentials. Claude Code: remove
          the user-scoped house server and re-add it.
        </li>
        <li>
          <strong>405 in a browser:</strong> Expected for GET on this POST-only endpoint.
          Verify with your MCP client or House’s server check.
        </li>
        <li>
          <strong>Port in use:</strong> Stop MCP, choose an available port, enable again
          and update the URL in all clients.
        </li>
        <li>
          <strong>Read-only / stale revision:</strong> Open the correct project, allow
          model edits in the intended scope, then ask the client to re-read and preview
          again. Project grants clear on switch; explicit local-session grants survive
          switches.
        </li>
        <li>
          <strong>Same Mac:</strong> These guides target local Claude Code, Codex and
          OpenCode. A remote/cloud execution environment cannot reach this Mac’s loopback
          address. Claude Desktop requires a separate supported integration; this guide
          does not configure it.
        </li>
        <li>
          <strong>Token rotation:</strong> Stop revokes the token and write access. Enable
          again for a fresh token, then update every client. Keep House open while using
          MCP.
        </li>
      </ul>
      <References />
    </Disclosure>
  );
}
function References(): ReactElement {
  return (
    <p>
      Official configuration references:{' '}
      <DocumentationLink id="claude-mcp">Claude Code</DocumentationLink> ·{' '}
      <DocumentationLink id="codex-mcp">Codex</DocumentationLink> ·{' '}
      <DocumentationLink id="opencode-mcp">OpenCode</DocumentationLink>.
    </p>
  );
}
