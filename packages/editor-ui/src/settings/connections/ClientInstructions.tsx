import { DocumentationLink } from './DocumentationLink';
import type { ReactElement } from 'react';
import type { McpClient } from '@house/desktop-bridge';
export function ClientInstructions({ client }: { client: McpClient }): ReactElement {
  if (client === 'Claude Code')
    return (
      <>
        <p>
          Install and sign in to{' '}
          <DocumentationLink id="claude-install">Claude Code</DocumentationLink>, then run
          this command in your Mac’s terminal. User scope makes House available across
          your local projects.
        </p>
        <p>
          If House is already configured, first run{' '}
          <code>claude mcp remove house --scope user</code>, then add it again below.
        </p>
      </>
    );
  if (client === 'Codex')
    return (
      <p>
        Install and sign in to{' '}
        <DocumentationLink id="codex-install">Codex</DocumentationLink>. Merge this table
        into <code>~/.codex/config.toml</code>, keeping other settings. Replace an
        existing house table; do not duplicate it. Restart your local Codex session or app
        after saving.
      </p>
    );
  return (
    <p>
      Install and sign in to{' '}
      <DocumentationLink id="opencode-install">OpenCode</DocumentationLink>. Merge{' '}
      <code>mcp.house</code> into your project’s <code>opencode.json</code> or user config{' '}
      <code>~/.config/opencode/opencode.json</code>. Keep other settings. Restart the
      local session. OAuth is disabled for House’s bearer token.
    </p>
  );
}
