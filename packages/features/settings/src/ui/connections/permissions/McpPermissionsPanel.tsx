import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import {
  mcpToolCatalog,
  mcpToolAllowed,
  readOnlyMcpPolicy,
  allowAllMcpPolicy,
  deniedMcpPolicy,
} from '@house/desktop-bridge';
import { useMcpPolicy } from './useMcpPolicy';
import type { McpPolicyEditor } from './useMcpPolicy';
import { ExposureCatalog } from './ExposureCatalog';
import { PolicyActions } from './PolicyActions';
export function McpPermissionsPanel({
  afterApply,
}: {
  afterApply: () => Promise<void>;
}): ReactElement {
  const editor = useMcpPolicy(afterApply);
  return (
    <section className="mcp-permissions" aria-label="MCP exposure policy">
      <h2>Choose exposed tools and access</h2>
      <PolicySummary editor={editor} />
      <p>
        Hide a tool to remove that entry point. Deny a category to block it across generic
        commands, aliases and batches. Full-project reads require all read categories.
        Model writes require Read access to their targets/dependencies and a project or
        local-session edit grant. App/library writes use their own category permissions.
        This policy applies to all clients of this local server and persists across
        projects.
      </p>
      {!window.houseDesktop && (
        <p className="connection-notice">
          Browser draft only. You can review, edit and save this browser’s draft here.
          Native MCP exposure is configured and enforced in Home for macOS; this draft
          does not change it.
        </p>
      )}
      {editor.saved.error && <p role="alert">{editor.saved.error}</p>}
      <PolicyPresets editor={editor} />
      <ExposureCatalog editor={editor} />
      <PolicyActions editor={editor} />
    </section>
  );
}
function PolicyPresets({ editor }: { editor: McpPolicyEditor }): ReactElement {
  return (
    <div className="mcp-policy-presets">
      <Button
        type="button"
        disabled={editor.busy}
        onClick={(): void => {
          editor.preset(readOnlyMcpPolicy());
        }}
      >
        Read-only policy
      </Button>
      <Button
        type="button"
        disabled={editor.busy}
        onClick={(): void => {
          const policy = deniedMcpPolicy();
          policy.disabledTools = mcpToolCatalog.map((t) => t.name);
          editor.preset(policy);
        }}
      >
        Deny all tools
      </Button>
      <Button
        type="button"
        disabled={editor.busy}
        onClick={(): void => {
          editor.preset(allowAllMcpPolicy());
        }}
      >
        Allow all categories
      </Button>
      <Button
        type="button"
        disabled={editor.busy}
        onClick={(): void => {
          void editor.reload();
        }}
      >
        Reload saved policy
      </Button>
      <small>
        Presets change the draft only. Apply persists the policy and revokes the native
        project edit grant. Reload replaces the current draft.
      </small>
    </div>
  );
}

function PolicySummary({ editor }: { editor: McpPolicyEditor }): ReactElement {
  const count = mcpToolCatalog.filter((t) =>
    mcpToolAllowed(t.name, editor.saved.policy),
  ).length;
  const draft = mcpToolCatalog.filter((t) => mcpToolAllowed(t.name, editor.draft)).length;
  return (
    <p>
      Inspect all {mcpToolCatalog.length} tools before starting MCP.{' '}
      {editor.loaded
        ? `Saved exposure: ${String(count)}/${String(mcpToolCatalog.length)} · policy revision ${String(editor.saved.revision)}.`
        : 'Native policy has not loaded. Saved exposure is unknown; load it before Apply.'}{' '}
      Draft exposure: {draft}/{mcpToolCatalog.length}.
    </p>
  );
}
